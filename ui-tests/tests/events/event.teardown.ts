import { test as teardown, expect } from '@playwright/test';

teardown.use({
    viewport: {
        height: 1080,
        width: 1920
    }
});

teardown('tear down test objects', async ({ page }) => {
    const eventName: string = process.env.EventName ? process.env.EventName : "My Event";
    const eventNameLocator: string = process.env.EventNameLocator ? process.env.EventNameLocator : "MY_EVENT";

    await page.goto('/app/main/events');
    await page.getByRole('link', { name: ' Events' }).click();
    await page.locator(`[id="select-${eventNameLocator}"]`).click();
    await page.getByTitle('Delete').click();
    await page.getByRole('button', { name: 'Yes' }).click();
    await expect(page.locator(`[id="select-${eventNameLocator}"]`)).not.toBeVisible();
});