import { test, expect } from '@playwright/test';

test.use({
  viewport: {
    height: 1080,
    width: 1920
  }
});

test('should impersonate client', async ({ page }) => {
  await page.goto('/account/login');
  await page.getByPlaceholder('User name or email *').fill('admin');
  await page.getByPlaceholder('Password *').fill('123qwe');
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.getByRole('link', { name: ' Clients' }).click();
  await page.getByRole('button', { name: ' Actions' }).click();
  await page.getByRole('link', { name: 'Login as this client' }).click();
  await page.getByRole('button', { name: 'Select' }).click();
  await expect(page).toHaveURL(/.*events/);
  await page.waitForTimeout(1000);
  await expect(page).toHaveScreenshot();
});