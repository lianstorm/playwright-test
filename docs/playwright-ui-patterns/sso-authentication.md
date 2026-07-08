# Login / SSO

## Flow

1. `page.goto()` a target deep link while unauthenticated.
2. The app redirects to `project.ivalua.com`'s login form.
3. Fill `#idlogin` (username) and `#inputPassword` (password).
4. Click `page.getByRole('button', { name: 'Sign in' })`.
5. The app redirects back through an `environment_sso` hop. To be safe,
   re-`page.goto()` the originally intended deep link explicitly afterward
   rather than assuming the redirect lands exactly there.

## Symptom: logging in fresh in every test is slow and becomes unreliable

Each login takes ~5-10s, and when six tests in one spec file each logged in
independently (in `beforeEach`), the sandbox occasionally failed to fully
render the post-login page — the login/SSO hop itself became a flakiness
source once repeated back-to-back many times in a short window.

**Fix:** authenticate once per spec file in `test.beforeAll`, then share the
resulting session across all tests in that file instead of re-logging in.

## Pitfall: `test.use({ storageState: file })` + writing that file in `beforeAll` in the same file

This looks like the idiomatic Playwright pattern but throws `ENOENT` for
*every* test in the file:

```js
// DOES NOT WORK if AUTH_FILE is written inside beforeAll below
test.use({ storageState: AUTH_FILE });

test.beforeAll(async ({ browser }) => {
  // ... login ...
  await context.storageState({ path: AUTH_FILE }); // too late
});
```

Playwright resolves/validates `storageState` file paths while setting up
fixtures for the whole worker, *before* any `beforeAll` hook runs — so the
file must already exist on disk beforehand. (This is why the standard advice
is a separate Playwright "setup project" with a project dependency that runs
first and writes the file before the main test project starts.)

**Fix used here (no project-dependency infra needed):** capture cookies in
`beforeAll` and inject them per test instead of using `storageState`:

```js
let sessionCookies;

test.beforeAll(async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(CREATE_URL);
  await page.locator('#idlogin').fill(USERNAME);
  await page.locator('#inputPassword').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.goto(CREATE_URL);
  await expect(page.locator(SOME_FIELD_THAT_ONLY_EXISTS_WHEN_LOGGED_IN)).toBeVisible({ timeout: 20000 });
  sessionCookies = await context.cookies();
  await context.close();
});

test.beforeEach(async ({ page }) => {
  await page.context().addCookies(sessionCookies);
  await page.goto(TARGET_URL);
});
```

If a suite grows large enough to span multiple spec files and this
per-file login becomes wasteful, revisit with a proper global-setup /
setup-project + `storageState` file written *before* the test run starts
(not inside a `beforeAll`).

## Credentials

Currently hardcoded directly in spec files, matching the existing repo
convention (`tests/ivalua_login.spec.js`). Flag to the user if this should
move to environment variables as the suite grows.
