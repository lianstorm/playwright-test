// @ts-check
import { test, expect } from '@playwright/test';

test('create purchase requisition in Ivalua academy sandbox', async ({ page }) => {
  await page.goto('https://academy02-emea.ivalua.app/buyer/academy-emea/sandbox96/ju2kh');

  // Not authenticated yet: this SSO hop lands on the project.ivalua.com login form.
  await page.locator('#idlogin').fill('lian_guanhua@mof.gov.sg');
  await page.locator('#inputPassword').fill('CoolBoy#19820604');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await page.goto('https://academy02-emea.ivalua.app/buyer/academy-emea/sandbox96/ju2kh/page.aspx/en/ord/basket_manage?Create');

  await page.locator('#body_x_tabc_identity_prxidentity_x_selOrg_search').click();
  await page.getByRole('option', { name: 'Manama (Manufacturing)' }).click();

  await page.locator('#body_x_tabc_identity_prxidentity_x_txtComment').fill('Guanhua Playwright test');

  await page.getByRole('button', { name: 'Save' }).click();

  await expect(page).toHaveURL(
    /^https:\/\/academy02-emea\.ivalua\.app\/buyer\/academy-emea\/sandbox96\/ju2kh\/page\.aspx\/en\/ord\/basket_manage\/.*/
  );
});
