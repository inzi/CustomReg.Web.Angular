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

test.describe('Event Settings Payment Gateways', () => {

    test('should set the payment gateway to stripe account for admin', async ({ page }) => {
        await page.getByRole('link', { name: ' Payment' }).click();
        await page.getByRole('button', { name: 'Use Stripe Account for admin' }).click();
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await page.getByRole('link', { name: ' Events' }).click();
        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await expect(page.locator('id=setPayment')).toBeChecked();
        await page.getByRole('link', { name: ' Event Settings' }).click();
        await page.getByRole('link', { name: ' Payment' }).click();
        await expect(page.locator('h1')).toContainText('Connected To Stripe');
        await expect(page.locator('app-payment')).toContainText('Account for admin admin (customregtim@gmail.com)');
        await page.getByRole('link', { name: ' Dashboard' }).click();
    });
});