import { test as setup, expect } from '@playwright/test';

const authFile = 'playwright/.auth/user.json';

setup.use({
    viewport: {
        height: 1080,
        width: 1920
    }
});

setup('authenticate', async ({ page }) => {
    // get user and password from environment
    const userName: string = process.env.USERNAME ? process.env.USERNAME : "";
    const password: string = process.env.PASSWORD ? process.env.PASSWORD : "";

    // log in as CRI Admin
    await page.goto('/account/login');
    await page.getByPlaceholder('User name or email *').click();
    await page.getByPlaceholder('User name or email *').fill(userName);
    await page.getByPlaceholder('User name or email *').press('Tab');
    await page.getByPlaceholder('Password *').fill(password);
    await page.getByRole('button', { name: 'Log in' }).click();
    // impersenate the Giant Admin
    await page.getByRole('link', { name: ' Clients' }).click();
    await page.getByRole('row', { name: ' Actions Giant The Giant' }).locator('#dropdownButton').click();
    await page.getByRole('link', { name: 'Login as this client' }).click();
    await page.getByRole('row', { name: 'Select admin admin (' }).getByRole('button').click();
    await expect(page).toHaveURL(/.*events/);
    await page.getByLabel('dismiss cookie message').click();
    await page.waitForTimeout(1000);

    // End of authentication steps.

    await page.context().storageState({ path: authFile });
});