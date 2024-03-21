import { test, expect, type Page } from '@playwright/test';

test.use({
    viewport: {
        height: 1080,
        width: 1920
    }
});

const eventName: string = process.env.EventName ? process.env.EventName : "My Event";
const eventNameLocator: string = process.env.EventNameLocator ? process.env.EventNameLocator : "MY_EVENT";

test.beforeEach(async ({ page }) => {
    await page.goto('/app/main/events');
    await page.locator(`id=${eventNameLocator}`).click();
    await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
    await page.getByRole('link', { name: ' Dashboard' }).click();
    await page.getByRole('link', { name: ' Event Settings' }).click();
});

test.describe('Event Settings Forms', () => {

    test('should set the on-line registration form active', async ({ page }) => {
        await page.getByRole('link', { name: ' Forms' }).click();
        await page.getByRole('button', { name: 'Edit' }).first().click();
        await page.getByPlaceholder('Form Name...').click();
        await page.getByPlaceholder('Form Name...').fill('Online Registration');
        await page.getByPlaceholder('Form Description...').click();
        await page.getByPlaceholder('Form Description...').fill('Default online registration form');
        await page.getByRole('button', { name: 'Inactive' }).click();
        await page.getByText('Active', { exact: true }).click();
        await page.getByPlaceholder('Active Until...').click();
        await page.getByPlaceholder('Active Until...').fill('09/14/2024');
        await page.getByPlaceholder('Active Until...').press('Enter');
        await page.getByRole('button', { name: 'Save' }).click();
        await expect(page.locator('css=.badge.bg-warning.text-dark')).toBeVisible();
        await expect(page.getByText('Until: 9/14/24')).toBeVisible();
        await page.goto('/app/main/events');
        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await expect(page.locator('id=setForms')).toBeChecked();
        await expect(page.locator('css=.badge.bg-warning.text-dark')).toBeVisible();
        await expect(page.getByText('Until: 9/14/24')).toBeVisible();
    });
});