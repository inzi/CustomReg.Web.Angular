import { test, expect, type Page } from '@playwright/test';
import { TestConfig } from '../shared/test-config';
import path from 'node:path';
import menuHelper from '../../menuHelper';
const fs = require('fs');

test.use({
  viewport: {
    height: 1080,
    width: 1920,
  },
});

let config: TestConfig = new TestConfig();
let menuItem = 'Reports';

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);

  // Expands event menu
  await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);
});

test.describe('Exports By Selection', { tag: '@regression' }, () => {
  test('keystone with empty table and disabled export', async ({ page }) => {
    // ARRANGE Navigate to Export By Selection
    await page.getByRole('link', { name: ' Exports ' }).click();
    await page.getByRole('link', { name: ' By Selection' }).click();

    // ACT Select Keystone and enable all columns
    await page.getByRole('combobox').selectOption('1: Object');
    await page.getByRole('button', { name: 'All' }).click();

    // ASSERT Check that table has appeared, but is empty and export button is disabled
    await expect(page.locator('wj-flex-grid > div > div').first()).toBeVisible();
    // Verify that the grid has headers but no data rows
    await expect(page.locator('.wj-rowheaders > div > .wj-cell').first()).not.toBeVisible();

    await expect(page.getByRole('button', { name: 'Export' })).toBeDisabled();
  });

  test('t-shirt, none button, and successfully export', async ({ page }) => {
    // ARRANGE Navigate to Export By Selection
    await page.getByRole('link', { name: ' Exports ' }).click();
    await page.getByRole('link', { name: ' By Selection' }).click();

    // ACT Enable all columns but also test that the none button works
    await page.getByRole('combobox').selectOption('3: Object');

    await page.getByRole('button', { name: 'All' }).click();
    await expect(page.locator('label').filter({ hasText: 'Id' }).locator('span')).toBeVisible();
    await page.getByRole('button', { name: 'None' }).click();
    await expect(page.locator('label').filter({ hasText: 'Id' }).locator('span')).toBeVisible();
    await page.getByRole('button', { name: 'All' }).click();

    // ASSERT Verify that table is populated and export button is functional
    await expect(page.locator('wj-flex-grid > div > div').first()).toBeVisible();
    // Verify that the grid has headers but no data rows
    await expect(page.locator('.wj-rowheaders > div > .wj-cell').first()).toBeVisible();

    await expect(page.getByRole('button', { name: 'Export' })).not.toBeDisabled();

    // Verify Excel export
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export' }).click();
    const download = await downloadPromise;

    // Verify Excel download
    expect(download).toBeTruthy();
    expect(download.suggestedFilename()).toContain('T-Shirt');
    expect(download.suggestedFilename()).toContain('.xlsx');

    // Verify file exists and delete it after test
    const downloadPath = await download.path();
    expect(downloadPath).toBeTruthy();
    await fs.promises.unlink(downloadPath);
  });

  test('t-shirt, individual columns, and successfully export', async ({ page }) => {
    // ARRANGE Navigate to Export By Selection
    await page.getByRole('link', { name: ' Exports ' }).click();
    await page.getByRole('link', { name: ' By Selection' }).click();

    // ACT Enable all columns except Member Number
    await page.getByRole('combobox').selectOption('3: Object');

    await page.locator('label').filter({ hasText: 'Id' }).locator('span').click();
    // await page.locator('label').filter({ hasText: 'Member Number' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Promo Code' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Confirmation Number' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Registration Form' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Type' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Status' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Day Registered' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Verified Time' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Cancellation Time' }).locator('span').click();
    await page.locator('label:nth-child(11) > span').click();
    await page.locator('label:nth-child(12) > span').click();
    await page.locator('label').filter({ hasText: 'First Name on Badge' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Last Name on Badge' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Full Name' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Prefix' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Credentials' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Title' }).locator('span').click();
    await page.locator('label:nth-child(19) > span').click();
    await page.locator('label').filter({ hasText: 'Email CC' }).locator('span').click();
    await page.locator('label:nth-child(21) > span').click();
    await page.locator('label').filter({ hasText: 'Exhibiting Company Name' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Booth Number' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Phone (E.164)' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Phone (If Dialed from USA)' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Phone (National)' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Date of Birth' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'ADA Requirements' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Dietary Restrictions' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Address Line 1' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Address Line 2' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Address City' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Address State / Province /' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Address State Code' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Address Zip / Postal Code' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Address Country' }).locator('span').click();
    await page.locator('label:nth-child(37) > span').click();
    await page.locator('label').filter({ hasText: 'Notes 2' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Notes 3' }).locator('span').click();

    await page.getByTestId('kt_wrapper').getByText('Name', { exact: true }).click();
    await page.getByText('Sale Date').click();
    await page.getByText('Quantity').click();
    await page.getByText('Total Price').click();

    // ASSERT Verify that table is populated without Member Number column and export button is functional
    await expect(page.locator('wj-flex-grid > div > div').first()).toBeVisible();
    // Verify that the grid has headers but no data rows
    await expect(page.locator('.wj-rowheaders > div > .wj-cell').first()).toBeVisible();

    await expect(page.getByRole('button', { name: 'Export' })).not.toBeDisabled();

    await expect(page.getByText('Member Number').nth(2)).not.toBeVisible();

    // Verify Excel export
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export' }).click();
    const download = await downloadPromise;

    // Verify Excel download
    expect(download).toBeTruthy();
    expect(download.suggestedFilename()).toContain('T-Shirt');
    expect(download.suggestedFilename()).toContain('.xlsx');

    // Verify file exists and delete it after test
    const downloadPath = await download.path();
    expect(downloadPath).toBeTruthy();
    await fs.promises.unlink(downloadPath);
  });
});
