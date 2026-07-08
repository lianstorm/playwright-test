// @ts-check
import { test, expect } from '@playwright/test';

const CREATE_URL =
  'https://academy02-emea.ivalua.app/buyer/academy-emea/sandbox96/ju2kh/page.aspx/en/ord/basket_manage?Create';
const CREATED_URL_RE =
  /^https:\/\/academy02-emea\.ivalua\.app\/buyer\/academy-emea\/sandbox96\/ju2kh\/page\.aspx\/en\/ord\/basket_manage\/.*/;

/**
 * The Ivalua combobox widget lazily renders its option list; clicking it and
 * scrolling to an option in a long unfiltered list is flaky. Typing first
 * filters the list down, which is both faster and mirrors real user behavior.
 */
async function selectDropdownOption(page, inputSelector, optionText, filterText = optionText) {
  const input = page.locator(inputSelector);
  await input.click();
  await input.pressSequentially(filterText, { delay: 30 });
  await page.getByRole('option', { name: optionText }).click();
  // Selecting Organization (and similar header fields) triggers an AJAX
  // update that repopulates dependent fields (e.g. Cost Center, Legal
  // Company); give it a moment to settle before interacting further.
  // (networkidle doesn't reliably resolve on this page, so a fixed pause is used instead.)
  await page.waitForTimeout(1000);
}

// The sandbox's SSO login is slow and gets flaky when repeated back-to-back
// across every test, so authenticate once here and hand the resulting session
// cookies to every test instead of logging in fresh each time.
let sessionCookies;

test.beforeAll(async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto(CREATE_URL);
  await page.locator('#idlogin').fill('lian_guanhua@mof.gov.sg');
  await page.locator('#inputPassword').fill('CoolBoy#19820604');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.goto(CREATE_URL);
  await expect(page.locator('#body_x_tabc_identity_prxidentity_x_selOrg_search')).toBeVisible({ timeout: 20000 });

  sessionCookies = await context.cookies();
  await context.close();
});

test.describe('Create purchase requisition (basket_manage)', () => {
  test.beforeEach(async ({ page }) => {
    await page.context().addCookies(sessionCookies);
    await page.goto(CREATE_URL);
    await expect(page.locator('#body_x_tabc_identity_prxidentity_x_selOrg_search')).toBeVisible({ timeout: 20000 });
  });

  test('blocks save when Organization is empty', async ({ page }) => {
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('Organization must have a value').first()).toBeVisible();
    await expect(page).toHaveURL(/\?Create$/);
  });

  test('creates a requisition with only the required fields', async ({ page }) => {
    await selectDropdownOption(page, '#body_x_tabc_identity_prxidentity_x_selOrg_search', 'Manama (Manufacturing)');

    await page.getByRole('button', { name: 'Save' }).click();

    await expect(page).toHaveURL(CREATED_URL_RE);
  });

  test('creates a requisition with a non-default Requisition Type', async ({ page }) => {
    await selectDropdownOption(page, '#body_x_tabc_identity_prxidentity_x_ddlType_search', 'Services (Fixed Price)');
    await selectDropdownOption(page, '#body_x_tabc_identity_prxidentity_x_selOrg_search', 'Manama (Manufacturing)');

    await page.getByRole('button', { name: 'Save' }).click();

    await expect(page).toHaveURL(CREATED_URL_RE);
  });

  test('creates a requisition with optional Cost Center and Comment filled in', async ({ page }) => {
    await selectDropdownOption(page, '#body_x_tabc_identity_prxidentity_x_selOrg_search', 'Manama (Manufacturing)');
    await selectDropdownOption(page, '#body_x_tabc_identity_prxidentity_x_selCCE_search', '1013 - IT', '1013');

    await page
      .locator('#body_x_tabc_identity_prxidentity_x_txtComment')
      .fill('Guanhua Playwright test - optional fields');

    await page.getByRole('button', { name: 'Save' }).click();

    await expect(page).toHaveURL(CREATED_URL_RE);
  });

  test('accepts a comment containing special/HTML characters without executing it', async ({ page }) => {
    let dialogFired = false;
    page.on('dialog', () => {
      dialogFired = true;
    });

    await selectDropdownOption(page, '#body_x_tabc_identity_prxidentity_x_selOrg_search', 'Manama (Manufacturing)');

    const comment = '<script>alert(1)</script> & "quoted" \'text\'';
    await page.locator('#body_x_tabc_identity_prxidentity_x_txtComment').fill(comment);

    await page.getByRole('button', { name: 'Save' }).click();

    await expect(page).toHaveURL(CREATED_URL_RE);
    expect(dialogFired).toBe(false);
  });

  test('toggling Open Requisition still allows a successful save', async ({ page }) => {
    await selectDropdownOption(page, '#body_x_tabc_identity_prxidentity_x_selOrg_search', 'Manama (Manufacturing)');

    await page.locator('#body_x_tabc_identity_prxidentity_x_chkOpenOrder_checkbox').check();

    await page.getByRole('button', { name: 'Save' }).click();

    await expect(page).toHaveURL(CREATED_URL_RE);
  });
});
