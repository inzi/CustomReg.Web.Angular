import { test, expect, type Page } from '@playwright/test';

test.use({
    viewport: {
        height: 1080,
        width: 1920
    }
});

test.beforeEach(async ({ page }) => {
    await page.goto('/app/main/events');
});

test.describe('Event Settings Packages', () => {

    test('should add a new exhibitor package', async ({ page }) => {
        const eventName: string = process.env.EventName ? process.env.EventName : "My Event";
        const eventNameLocator: string = process.env.EventNameLocator ? process.env.EventNameLocator : "MY_EVENT";

        await page.locator(`id=${eventNameLocator}`).click();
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

        await page.locator(`id=${eventNameLocator}`).click();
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

});