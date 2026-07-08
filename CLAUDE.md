# Playwright-test

Playwright end-to-end tests against an Ivalua procurement SaaS sandbox
(`academy02-emea.ivalua.app`, academy-emea/sandbox96 tenant).

## Before writing a new test

Read [docs/playwright-ui-patterns/](docs/playwright-ui-patterns/) first.
Different pages/modules in this app reuse the same UI components
(searchable comboboxes, SSO login, AJAX-linked fields, etc), and that
folder documents concrete fixes for flakiness/correctness issues already
hit on those components — applying them up front avoids repeating the
same debugging cycle on every new page.

**After fixing a new issue** for a UI component (new or already covered),
add it to the relevant file in that folder using the existing
Symptom/Fix format, so the next script benefits from it too.

## Known project quirks

- `playwright.config.js` and `playwright.config.ts` both set
  `testDir: './e2e'`, but the Ivalua spec files live under `tests/` and
  are not picked up by a plain `npx playwright test`. Point `--config` at
  a config with `testDir: './tests'`, or ask before changing the shared
  config since it also governs the `e2e/` tests.
- Test credentials are hardcoded directly in spec files (see
  `tests/ivalua_login.spec.js`), not read from environment variables.
