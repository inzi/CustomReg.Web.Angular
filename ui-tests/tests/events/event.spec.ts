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

    test('should add demographic questions', async ({ page }) => {
        const eventName: string = process.env.EventName ? process.env.EventName : "My Event";
        const eventNameLocator: string = process.env.EventNameLocator ? process.env.EventNameLocator : "MY_EVENT";

        await page.getByTestId(eventNameLocator).getByRole('link').click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await page.getByRole('link', { name: ' Event Settings' }).click();
        await page.getByRole('link', { name: ' Demographics' }).click();
        await page.getByRole('button', { name: ' Add A Question' }).click();
        await page.getByPlaceholder('What would you like to ask?').click();
        await page.getByPlaceholder('What would you like to ask?').fill('What is your favorite beer style');
        await page.getByRole('radio', { name: 'Dropdown ' }).click();
        await page.getByRole('button', { name: ' Add Answer Option' }).click();
        await page.getByPlaceholder('Demographic Answer').click();
        await page.getByPlaceholder('Demographic Answer').fill('Pilsner');
        await page.getByRole('button', { name: ' Add Answer Option' }).click();
        await page.getByPlaceholder('Demographic Answer').nth(1).click();
        await page.getByPlaceholder('Demographic Answer').nth(1).fill('Stout');
        await page.getByRole('button', { name: ' Add Answer Option' }).click();
        await page.getByPlaceholder('Demographic Answer').nth(2).click();
        await page.getByPlaceholder('Demographic Answer').nth(2).fill('IPA');
        await page.getByRole('button', { name: ' Add Answer Option' }).click();
        await page.getByPlaceholder('Demographic Answer').nth(3).click();
        await page.getByPlaceholder('Demographic Answer').nth(3).fill('Wheat');
        await page.getByRole('button', { name: ' Add Answer Option' }).click();
        await page.getByPlaceholder('Demographic Answer').nth(4).click();
        await page.getByPlaceholder('Demographic Answer').nth(4).fill('Belgian');
        await page.getByRole('button', { name: ' Add A Question' }).click();
        await page.getByPlaceholder('What would you like to ask?').nth(1).click();
        await page.getByPlaceholder('What would you like to ask?').nth(1).fill('Do you like pretzels with your beer');
        await page.getByRole('radio', { name: 'Radio List ' }).nth(1).click();
        await page.getByRole('button', { name: ' Add Answer Option' }).nth(1).click();
        await page.locator('div:nth-child(2) > .card-body > .list-group > .list-group-item > .row > div > .form-control').click();
        await page.locator('div:nth-child(2) > .card-body > .list-group > .list-group-item > .row > div > .form-control').fill('Yes');
        await page.getByRole('button', { name: ' Add Answer Option' }).nth(1).click();
        await page.locator('div:nth-child(2) > .card-body > .list-group > li:nth-child(2) > .row > div > .form-control').click();
        await page.locator('div:nth-child(2) > .card-body > .list-group > li:nth-child(2) > .row > div > .form-control').fill('No');
        await page.getByRole('button', { name: ' Save' }).click();
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await page.getByRole('link', { name: ' Event Settings' }).click();
        await page.getByRole('link', { name: ' Demographics' }).click();
        await expect(page.getByRole('table')).toContainText('Do you like pretzels with your beer');
        await expect(page.getByRole('table')).toContainText('Yes');
        await expect(page.getByRole('table')).toContainText('No');
        await expect(page.getByRole('table')).toContainText('What is your favorite beer style');
        await expect(page.getByRole('table')).toContainText('Pilsner');
        await expect(page.getByRole('table')).toContainText('Stout');
        await expect(page.getByRole('table')).toContainText('IPA');
        await expect(page.getByRole('table')).toContainText('Wheat');
        await expect(page.getByRole('table')).toContainText('Belgian');
        await page.getByRole('link', { name: ' Dashboard' }).click();
    });

    test('should delete an event', async ({ page }) => {
        const eventName: string = process.env.EventName ? process.env.EventName : "My Event";
        const eventNameLocator: string = process.env.EventNameLocator ? process.env.EventNameLocator : "MY_EVENT";

        await page.getByRole('link', { name: ' Events' }).click();
        await page.locator(`[id="select-${eventNameLocator}"]`).click();
        await page.getByTitle('Delete').click();
        await page.getByRole('button', { name: 'Yes' }).click();
        await expect(page.locator(`[id="select-${eventNameLocator}"]`)).not.toBeVisible();
    });
});