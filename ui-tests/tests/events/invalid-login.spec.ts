import { test, expect } from '@playwright/test';

test.use({
  viewport: {
    height: 1080,
    width: 1920
  }
});

test('should fail invalid login', async ({ page }) => {
  await page.goto('/account/login');
  await page.getByPlaceholder('User name or email *').click();
  await page.getByPlaceholder('User name or email *').fill('jim');
  await page.getByPlaceholder('User name or email *').press('Tab');
  await page.getByPlaceholder('Password *').fill('123qwe');
  await page.getByPlaceholder('Password *').press('Tab');
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.waitForTimeout(1000);
  await expect(page).toHaveScreenshot();
});