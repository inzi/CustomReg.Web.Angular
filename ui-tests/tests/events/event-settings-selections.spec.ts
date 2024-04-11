import { test, expect, type Page } from '@playwright/test';

test.use({
  viewport: {
    height: 1080,
    width: 1920,
  },
});

const eventName: string = process.env.EventName ? process.env.EventName : 'My Event';
const eventNameLocator: string = process.env.EventNameLocator ? process.env.EventNameLocator : 'MY_EVENT';

test.beforeEach(async ({ page }) => {
  await page.goto('/app/main/events');
  await page.locator(`id=${eventNameLocator}`).click();
  await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
  await page.getByRole('link', { name: ' Dashboard' }).click();
  await page.getByRole('link', { name: ' Event Settings' }).click();
});

test.describe('Event Settings Selections', () => {
  test('should add a new selection', async ({ page }) => {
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
    await expect(
      page.locator('table').filter({ hasText: 'Selection Name Quantity Per' }).getByRole('textbox').nth(2),
    ).toHaveValue('T-shirt');
    await expect(
      page.locator('table').filter({ hasText: 'Selection Name Quantity Per' }).getByPlaceholder('Price').nth(2),
    ).toHaveValue('25');
    await page.getByRole('link', { name: ' Dashboard' }).click();
  });

  test('should change selection prices', async ({ page }) => {
    await page.getByRole('link', { name: ' Products' }).click();
    await page.getByPlaceholder('Price').nth(3).click();
    await page.getByPlaceholder('Price').nth(3).fill('10');
    await page.getByPlaceholder('Price').nth(4).click();
    await page.getByPlaceholder('Price').nth(4).fill('15');
    await page.getByTestId('saveSelections').click();
    await page.getByRole('link', { name: ' Dashboard' }).click();
    await page.getByRole('link', { name: ' Event Settings' }).click();
    await page.getByRole('link', { name: ' Products' }).click();
    await expect(page.getByPlaceholder('Price').nth(3)).toHaveValue('10');
    await expect(page.getByPlaceholder('Price').nth(4)).toHaveValue('15');
    await expect(page.getByPlaceholder('Price').nth(5)).toHaveValue('25');
    await page.getByRole('link', { name: ' Dashboard' }).click();
  });

  test('should set inventory for selections', async ({ page }) => {
    await page.getByRole('link', { name: ' Inventory' }).click();
    await page.getByRole('button', { name: ' Edit' }).nth(1).click();
    await page.getByRole('row', { name: 'Keynote  Share Max' }).getByLabel('').check();
    await page.getByRole('spinbutton').click();
    await page.getByRole('spinbutton').fill('200');
    await page.getByLabel('Hide').check();
    await page.getByRole('row', { name: 'Lunch  Share Max' }).getByLabel('').check();
    await page.getByRole('row', { name: 'Lunch  Share Max' }).getByRole('spinbutton').click();
    await page.getByRole('row', { name: 'Lunch  Share Max' }).getByRole('spinbutton').fill('200');
    await page.getByRole('row', { name: 'Lunch  Share Max 0 What' }).getByLabel('Hide').check();
    await page.getByRole('row', { name: 'T-shirt  Share Max' }).getByLabel('').check();
    await page.getByRole('row', { name: 'T-shirt  Share Max' }).getByRole('spinbutton').click();
    await page.getByRole('row', { name: 'T-shirt  Share Max' }).getByRole('spinbutton').fill('200');
    await page.getByRole('row', { name: 'T-shirt  Share Max 0 What' }).getByLabel('Hide').check();
    await page.getByRole('button', { name: ' Save' }).click();
    await page.getByRole('link', { name: ' Dashboard' }).click();
    await page.getByRole('link', { name: ' Event Settings' }).click();
    await page.getByRole('link', { name: ' Inventory' }).click();
    await expect(page.locator('app-inventory')).toContainText('200');
    await expect(page.locator('app-inventory')).toContainText('200');
    await expect(page.locator('app-inventory')).toContainText('200');
    await page.getByRole('link', { name: ' Dashboard' }).click();
  });

  test('should delete a selection', async ({ page }) => {
    await page.getByRole('link', { name: ' Event Settings' }).click();
    await page.getByRole('link', { name: ' Products' }).click();
    await page.getByRole('button', { name: ' Add Selection' }).click();
    await page.getByRole('row', { name: '   Required Required' }).getByRole('textbox').click();
    await page.getByRole('row', { name: '   Required Required' }).getByRole('textbox').fill('To Be Deleted');
    await page.getByRole('cell', { name: 'Required' }).getByPlaceholder('Price').click();
    await page.getByRole('cell', { name: 'Required' }).getByPlaceholder('Price').fill('0');
    await page.getByTestId('saveSelections').click();
    await page.getByRole('link', { name: ' Dashboard' }).click();
    await page.getByRole('link', { name: ' Event Settings' }).click();
    await page.getByRole('link', { name: ' Products' }).click();
    await page.locator('tr:nth-child(4) > td > button:nth-child(3)').click();
    await page.getByRole('button', { name: 'Yes' }).click();
    await page.getByTestId('saveSelections').click();
    await page.getByRole('link', { name: ' Dashboard' }).click();
    await page.getByRole('link', { name: ' Event Settings' }).click();
    await page.getByRole('link', { name: ' Products' }).click();
    await expect(page.locator('tr:nth-child(4) > td:nth-child(2) > .form > .form-control')).not.toBeVisible();
  });
});
