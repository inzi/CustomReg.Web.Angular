import { test, expect, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {

    await page.goto('http://localhost:4200/account/login');
    await page.getByPlaceholder('User name or email *').click();
    await page.getByPlaceholder('User name or email *').fill('jim');
    await page.getByPlaceholder('User name or email *').press('Tab');
    await page.getByPlaceholder('Password *').fill('123qwe');
    await page.getByRole('button', { name: 'Log in' }).click();
    await page.getByRole('link', { name: ' Clients' }).click();
    await page.getByRole('row', { name: ' Actions Giant The Giant' }).locator('#dropdownButton').click();
    await page.getByRole('link', { name: 'Login as this client' }).click();
    await page.getByRole('row', { name: 'Select admin admin (' }).getByRole('button').click();
    await expect(page).toHaveURL(/.*events/);
    await page.getByLabel('dismiss cookie message').click();
    await page.waitForTimeout(1000);
});

test.describe('Event', () => {

    test('should create a new event', async ({ page }) => {
        const eventName: string = process.env.EventName ? process.env.EventName : "My Event";
        const eventNameLocator: string = process.env.EventNameLocator ? process.env.EventNameLocator : "MY_EVENT";

        await page.locator('id=createNewEvent').click();
        await page.locator('input[name="name"]').click();
        await page.locator('input[name="name"]').fill(eventName);
        await page.getByRole('button', { name: ' Save' }).click();
        await page.getByTestId(eventNameLocator).getByRole('link').click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
    });

    test('should add a new exhibitor package', async ({ page }) => {
        const eventName: string = process.env.EventName ? process.env.EventName : "My Event";
        const eventNameLocator: string = process.env.EventNameLocator ? process.env.EventNameLocator : "MY_EVENT";

        await page.getByTestId(eventNameLocator).getByRole('link').click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await page.getByRole('link', { name: ' Event Settings' }).click();
        await page.getByRole('link', { name: ' Products' }).click();
        await page.getByRole('button', { name: ' Add Package' }).click();
        await page.getByRole('row', { name: '   Required Required' }).getByRole('textbox').first().click();
        await page.getByRole('row', { name: '   Required Required' }).getByRole('textbox').first().fill('Exhibitor');
        await page.locator('tr:nth-child(3) > td:nth-child(3) > .form-group > .form-control').fill('Exhibitor');
        await page.locator('tr:nth-child(3) > td:nth-child(3) > .form-group > .form-control').press('Tab');
        await page.getByPlaceholder('Price').nth(2).fill('50');
        await page.getByRole('button', { name: ' Save Packages' }).click();
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await page.getByRole('link', { name: ' Event Settings' }).click();
        await page.getByRole('link', { name: ' Products' }).click();
        await expect(page.locator('tr:nth-child(3) > td:nth-child(2) > .form > .form-control')).toHaveValue('Exhibitor');
        await expect(page.locator('tr:nth-child(3) > td:nth-child(3) > .form-group > .form-control')).toHaveValue('Exhibitor');
        await expect(page.getByPlaceholder('Price').nth(2)).toHaveValue('50');
        await page.getByRole('link', { name: ' Dashboard' }).click();
    });

    test('should change package prices', async ({ page }) => {
        const eventName: string = process.env.EventName ? process.env.EventName : "My Event";
        const eventNameLocator: string = process.env.EventNameLocator ? process.env.EventNameLocator : "MY_EVENT";

        await page.getByTestId(eventNameLocator).getByRole('link').click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await page.getByRole('link', { name: ' Event Settings' }).click();
        await page.getByRole('link', { name: ' Products' }).click();
        await page.getByPlaceholder('Price').first().fill('50');
        await page.getByPlaceholder('Price').nth(1).click();
        await page.getByPlaceholder('Price').nth(1).fill('25');
        await page.getByRole('button', { name: ' Save Packages' }).click();
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await page.getByRole('link', { name: ' Event Settings' }).click();
        await page.getByRole('link', { name: ' Products' }).click();
        await expect(page.getByPlaceholder('Price').first()).toHaveValue('50');
        await expect(page.getByPlaceholder('Price').nth(1)).toHaveValue('25');
        await expect(page.getByPlaceholder('Price').nth(2)).toHaveValue('50');

        await page.getByRole('link', { name: ' Dashboard' }).click();
    });

    test('should add a new selection', async ({ page }) => {
        const eventName: string = process.env.EventName ? process.env.EventName : "My Event";
        const eventNameLocator: string = process.env.EventNameLocator ? process.env.EventNameLocator : "MY_EVENT";

        await page.getByTestId(eventNameLocator).getByRole('link').click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await page.getByRole('link', { name: ' Event Settings' }).click();
        await page.getByRole('link', { name: ' Products' }).click();
        await page.getByRole('button', { name: ' Add Selection' }).click();
        await page.getByRole('row', { name: '   Required', exact: true }).getByPlaceholder('Price').click();
        await page.getByRole('row', { name: '   Required', exact: true }).getByPlaceholder('Price').fill('0.05');
        await page.getByRole('row', { name: '   Required Required' }).getByRole('textbox').click();
        await page.getByRole('row', { name: '   Required Required' }).getByRole('textbox').fill('T-shirt');
        await page.getByRole('cell', { name: 'Required' }).getByPlaceholder('Price').click();
        await page.getByRole('cell', { name: 'Required' }).getByPlaceholder('Price').fill('25');
        await page.getByRole('button', { name: ' Save Selections' }).click();
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await page.getByRole('link', { name: ' Event Settings' }).click();
        await page.getByRole('link', { name: ' Products' }).click();
        await expect(page.locator('table').filter({ hasText: 'Selection Name Quantity Per' }).getByRole('textbox').nth(2)).toHaveValue('T-shirt');
        await expect(page.locator('table').filter({ hasText: 'Selection Name Quantity Per' }).getByPlaceholder('Price').nth(2)).toHaveValue('25');
        await page.getByRole('link', { name: ' Dashboard' }).click();
    });

    test('should delete an event', async ({ page }) =>{
        const eventName: string = process.env.EventName ? process.env.EventName : "My Event";
        const eventNameLocator: string = process.env.EventNameLocator ? process.env.EventNameLocator : "MY_EVENT";

        await page.getByRole('link', { name: ' Events' }).click();
        await page.locator(`[id="select-${eventNameLocator}"]`).click();
        await page.getByTitle('Delete').click();
        await page.getByRole('button', { name: 'Yes' }).click();
    });
});