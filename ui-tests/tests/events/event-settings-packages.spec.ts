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

test.describe('Event Settings Packages', () => {
  test('should add a new exhibitor package', async ({ page }) => {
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
    await expect(page.locator('tr:nth-child(3) > td:nth-child(3) > .form-group > .form-control')).toHaveValue(
      'Exhibitor',
    );
    await expect(page.getByPlaceholder('Price').nth(2)).toHaveValue('50');
    await page.getByRole('link', { name: ' Dashboard' }).click();
    await expect(page.locator('id=setProductsAndPricing')).toBeChecked();
  });

  test('should change package prices', async ({ page }) => {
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

  test('should set inventory for packages', async ({ page }) => {
    await page.getByRole('link', { name: ' Inventory' }).click();
    await page.getByRole('button', { name: ' Edit' }).first().click();
    await page.getByRole('row', { name: 'Full Conference  Share Max' }).getByLabel('').check();
    await page.getByRole('spinbutton').click();
    await page.getByRole('spinbutton').fill('200');
    await page.getByLabel('Hide').check();
    await page.getByRole('row', { name: 'One Day  Share Max' }).getByLabel('').check();
    await page.getByRole('row', { name: 'One Day  Share Max' }).getByRole('spinbutton').click();
    await page.getByRole('row', { name: 'One Day  Share Max' }).getByRole('spinbutton').fill('200');
    await page.getByRole('row', { name: 'One Day  Share Max 0 What' }).getByLabel('Hide').check();
    await page.getByRole('row', { name: 'Exhibitor  Share Max' }).getByLabel('').check();
    await page.getByRole('row', { name: 'Exhibitor  Share Max' }).getByRole('spinbutton').click();
    await page.getByRole('row', { name: 'Exhibitor  Share Max' }).getByRole('spinbutton').fill('200');
    await page.getByRole('row', { name: 'Exhibitor  Share Max 0 What' }).getByLabel('Hide').check();
    await page.getByRole('button', { name: ' Save' }).click();
    await page.getByRole('link', { name: ' Dashboard' }).click();
    await page.getByRole('link', { name: ' Event Settings' }).click();
    await page.getByRole('link', { name: ' Inventory' }).click();
    await expect(page.locator('app-inventory')).toContainText('200');
    await expect(page.locator('app-inventory')).toContainText('200');
    await expect(page.locator('app-inventory')).toContainText('200');
    await page.getByRole('link', { name: ' Dashboard' }).click();
  });

  test('should delete a package', async ({ page }) => {
    await page.getByRole('link', { name: ' Products' }).click();
    await page.getByRole('button', { name: ' Add Package' }).click();
    await page.getByRole('row', { name: '   Required Required' }).getByRole('textbox').first().click();
    await page.getByRole('row', { name: '   Required Required' }).getByRole('textbox').first().fill('To Be Deleted');
    await page.getByRole('cell', { name: 'Required' }).getByPlaceholder('Price').fill('0');
    await page.getByTestId('saveProducts').click();
    await page.getByRole('link', { name: ' Dashboard' }).click();
    await page.getByRole('link', { name: ' Event Settings' }).click();
    await page.getByRole('link', { name: ' Products' }).click();
    await page.locator('tr:nth-child(4) > td > button:nth-child(3)').click();
    await page.getByRole('button', { name: 'Yes' }).click();
    await page.getByTestId('saveProducts').click();
    await page.getByRole('link', { name: ' Dashboard' }).click();
    await page.getByRole('link', { name: ' Event Settings' }).click();
    await page.getByRole('link', { name: ' Products' }).click();
    await expect(page.locator('tr:nth-child(4) > td:nth-child(2) > .form > .form-control')).not.toBeVisible();
  });
});
