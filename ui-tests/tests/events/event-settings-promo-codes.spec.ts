import { test, expect, type Page } from '@playwright/test';

test.use({
    viewport: {
        height: 1080,
        width: 1920
    }
});

test.beforeEach(async ({ page }) => {
    await page.goto('/app/main/events');
    await page.locator(`id=${eventNameLocator}`).click();
    await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
    await page.getByRole('link', { name: ' Dashboard' }).click();
    await page.getByRole('link', { name: ' Event Settings' }).click();
});

const eventName: string = process.env.EventName ? process.env.EventName : "My Event";
const eventNameLocator: string = process.env.EventNameLocator ? process.env.EventNameLocator : "MY_EVENT";

test.describe('Event Settings Promo Codes', () => {

    test('should add promo code attendees', async ({ page }) => {
        await page.getByRole('link', { name: ' Promo Codes' }).click();
        await page.getByRole('button', { name: ' Add or Edit Code' }).click();
        await page.locator('input[name="code"]').click();
        await page.locator('input[name="code"]').fill('JIM10OFF');
        await page.locator('input[name="type"]').click();
        await page.locator('input[name="type"]').fill('Discount');
        await page.locator('input[name="description"]').click();
        await page.locator('input[name="description"]').fill('10% Off Attendees');
        await page.getByRole('spinbutton').click();
        await page.getByRole('spinbutton').fill('5');
        await page.getByRole('button', { name: ' Add Package Discount' }).click();
        await page.locator('div').filter({ hasText: /^-- Choose a Package --Full ConferenceOne DayExhibitor$/ }).getByRole('combobox').selectOption('Full Conference');
        await page.getByRole('spinbutton').nth(1).click();
        await page.getByRole('spinbutton').nth(1).fill('10');
        await page.locator('div').filter({ hasText: /^Dollars OffPercentage OffFixed Cost$/ }).getByRole('combobox').selectOption('1');
        await page.getByRole('button', { name: ' Add Package Discount' }).click();
        await page.getByRole('combobox').nth(2).selectOption('One Day');
        await page.getByRole('spinbutton').nth(2).click();
        await page.getByRole('spinbutton').nth(2).fill('10');
        await page.getByRole('combobox').nth(3).selectOption('1');
        await page.getByRole('button', { name: ' Add Promo Code' }).click();      
    });

    test('should add promo code for exhibitors', async ({ page }) => {
        await page.getByRole('link', { name: ' Promo Codes' }).click();
        await page.getByRole('button', { name: ' Add or Edit Code' }).click();
        await page.locator('input[name="code"]').click();
        await page.locator('input[name="code"]').fill('JIM20OFF');
        await page.locator('input[name="type"]').click();
        await page.locator('input[name="type"]').fill('Discount');
        await page.locator('input[name="description"]').click();
        await page.locator('input[name="description"]').fill('20% Off Exhibitors');
        await page.getByRole('spinbutton').click();
        await page.getByRole('spinbutton').fill('5');
        await page.getByRole('button', { name: ' Add Package Discount' }).click();
        await page.locator('div').filter({ hasText: /^-- Choose a Package --Full ConferenceOne DayExhibitor$/ }).getByRole('combobox').selectOption('Exhibitor');
        await page.getByRole('spinbutton').nth(1).click();
        await page.getByRole('spinbutton').nth(1).fill('20');
        await page.locator('div').filter({ hasText: /^Dollars OffPercentage OffFixed Cost$/ }).getByRole('combobox').selectOption('1');
        await page.getByRole('button', { name: ' Add Promo Code' }).click();    
    });

    test('should assert promo codes were saved', async ({ page }) => {
        await page.getByRole('link', { name: ' Promo Codes' }).click();
        await expect(page.getByRole('grid')).toContainText('JIM10OFF');
        await expect(page.getByRole('grid')).toContainText('Discount');
        await expect(page.getByRole('grid')).toContainText('10% Off Attendees');
        await expect(page.getByRole('grid')).toContainText('5');
        await expect(page.getByRole('row', { name: 'JIM10OFF Discount 10% Off' }).getByLabel('', { exact: true })).toBeChecked();
        await expect(page.getByRole('grid')).toContainText('10');
        await expect(page.getByRole('grid')).toContainText('Percent Off');
        await expect(page.getByRole('grid')).toContainText('10');
        await expect(page.getByRole('grid')).toContainText('Percent Off');
        await expect(page.getByRole('grid')).toContainText('JIM20OFF');
        await expect(page.getByRole('grid')).toContainText('Discount');
        await expect(page.getByRole('grid')).toContainText('20% Off Exhibitors');
        await expect(page.getByRole('grid')).toContainText('5');
        await expect(page.getByRole('row', { name: 'JIM20OFF Discount 20% Off' }).getByLabel('', { exact: true })).toBeChecked();
        await expect(page.getByRole('grid')).toContainText('20');
        await expect(page.getByRole('grid')).toContainText('Percent Off');      
    });
});