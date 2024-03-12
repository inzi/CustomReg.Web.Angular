import { test, expect } from '@playwright/test';

test.use({
  viewport: {
    height: 1080,
    width: 1920
  }
});

test('should allow valid login', async ({ page }) => {
  await page.goto('/account/login');
  await page.getByPlaceholder('User name or email *').fill('admin');
  await page.getByPlaceholder('Password *').fill('123qwe');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(/.*hostDashboard/);
  await page.waitForTimeout(2000);
  await expect(page).toHaveScreenshot();
});