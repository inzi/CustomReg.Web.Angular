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

test.describe('Event Settings Selections', () => {

    test('should add a new selection', async ({ page }) => {
        const eventName: string = process.env.EventName ? process.env.EventName : "My Event";
        const eventNameLocator: string = process.env.EventNameLocator ? process.env.EventNameLocator : "MY_EVENT";

        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await page.getByRole('link', { name: ' Event Settings' }).click();
        await page.getByRole('link', { name: ' Products' }).click();
        await page.getByRole('button', { name: ' Add Selection' }).click();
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

});