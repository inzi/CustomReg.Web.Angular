import { test as setup, expect } from '@playwright/test';

const authFile = 'playwright/.auth/user.json';

setup.use({
    viewport: {
        height: 1080,
        width: 1920
    }
});

setup('authenticate', async ({ page }) => {
    // Global Process Variables used by other tests
    // set event name to today's date and time
    const today: Date = new Date();
    const formattedDate = `${today.getFullYear()}${(`0${today.getMonth() + 1}`).slice(-2)}${(`0${today.getDate() + 1}`).slice(-2)}T${(`0${today.getHours()}`).slice(-2)}:${(`0${today.getMinutes()}`).slice(-2)}`;
    const eventName = `Test Event ${formattedDate}`;
    process.env.EventName = eventName;
    // set event locator to eventName Uppercase with underscores
    const eventLocator = eventName.replace(/\s+/g, '_').toUpperCase();
    process.env.EventNameLocator = eventLocator;
    // set username and password for authentication
    process.env.USERNAME = 'admin';
    process.env.PASSWORD = '123QWEabc';

    // log in as CRI Admin
    await page.goto('/account/login');
    await page.getByPlaceholder('User name or email *').click();
    await page.getByPlaceholder('User name or email *').fill(process.env.USERNAME);
    await page.getByPlaceholder('User name or email *').press('Tab');
    await page.getByPlaceholder('Password *').fill(process.env.PASSWORD);
    await page.getByRole('button', { name: 'Log in' }).click();

    // impersenate the Giant Admin
    await page.getByRole('link', { name: ' Clients' }).click();
    await page.getByRole('row', { name: ' Actions Default Default' }).locator('#dropdownButton').click();
    await page.getByRole('link', { name: 'Login as this client' }).click();
    await page.getByRole('row', { name: 'Select admin admin (' }).getByRole('button').click();
    await expect(page).toHaveURL(/.*events/);
    // await page.getByLabel('dismiss cookie message').click();
    await page.waitForTimeout(1000);

    await page.context().storageState({ path: authFile });
    // End of authentication steps.

    // create event used for tests
    await page.locator('id=createNewEvent').click();
    await page.locator('input[name="name"]').click();
    await page.locator('input[name="name"]').fill(process.env.EventName);
    await page.getByRole('button', { name: ' Save' }).click();
    await page.locator(`id=${process.env.EventNameLocator}`).click();
    await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(process.env.EventName);
});