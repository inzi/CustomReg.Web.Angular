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

test.describe('Revenue Report', { tag: '@regression' }, () => {
  test('Revenue Report Date Range Filter', async ({ page }) => {
    // ARRANGE Navigate to Revenue Report
    await page.getByRole('link', { name: ' Reports ' }).click();
    await page.getByRole('link', { name: ' Revenue' }).click();

    // ACT Set Date Range to date with no data
    await page.getByPlaceholder('All Time').click();
    await page.getByPlaceholder('All Time').fill('09/01/1890 - 09/04/1890');
    await page.getByPlaceholder('All Time').press('Enter');

    // ASSERT
    // Check that the date range is set correctly
    await expect(page.getByPlaceholder('All Time')).toHaveValue('09/01/1890 - 09/04/1890');

    // Verify revenue totals show zero or appropriate empty state
    await expect(page.getByRole('row')).toContainText('0');

    // Ensure the table or grid is empty
    await expect(page.locator('table.revenue-table tbody tr')).toHaveCount(0);
  });

  test('Reset Button Functionality', async ({ page }) => {
    // ARRANGE Navigate to Revenue Report
    await page.getByRole('link', { name: ' Reports ' }).click();
    await page.getByRole('link', { name: ' Revenue' }).click();

    // ACT Set Date Range and then use the reset button
    await page.getByPlaceholder('All Time').click();
    await page.getByPlaceholder('All Time').fill('09/01/1890 - 09/04/1890');
    await page.getByPlaceholder('All Time').press('Enter');
    await page.getByRole('button', { name: ' Reset' }).click();

    // ASSERT Check that the date range is reset
    await expect(page.getByPlaceholder('All Time')).toBeEmpty();
  });

  test('Card Revenue/Type Card Check', async ({ page }) => {
    // ARRANGE Navigate to Revenue Report
    await page.getByRole('link', { name: ' Reports ' }).click();
    await page.getByRole('link', { name: ' Revenue' }).click();

    // ACT Set Date Range and then use the reset button
    await page.getByRole('button', { name: '' }).click();
    await page.waitForTimeout(500);

    // ASSERT Check visibility of the new card
    await expect(page.locator('div:nth-child(2) > .kt-portlet > .kt-portlet__body')).toBeVisible();
    await expect(page.locator('app-revenue')).toContainText('visa');
    //await expect(page.locator('app-revenue')).toContainText('1,000');

    await page.getByRole('button', { name: '' }).click();
    await page.waitForTimeout(500);
    await expect(page.locator('div:nth-child(2) > .kt-portlet > .kt-portlet__body')).not.toBeVisible();
  });

  test('Revenue Report Export to Excel', async ({ page }) => {
    // ARRANGE Navigate to Revenue Report
    await page.getByRole('link', { name: ' Reports ' }).click();
    await page.getByRole('link', { name: ' Revenue' }).click();
    
    // ACT Download the Revenue Report Table
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export to excel' }).first().click();
    const download = await downloadPromise;

    // ASSERT Verify the name of the downloaded file and delete it
    expect(download.suggestedFilename()).toMatch(/revenue_report/);
    expect(download.suggestedFilename()).toMatch(/\.csv$/);
    await download.delete();

  });

  test('Credit Card Export to Excel', async ({ page }) => {
    // ARRANGE Navigate to Revenue Report
    await page.getByRole('link', { name: ' Reports ' }).click();
    await page.getByRole('link', { name: ' Revenue' }).click();
    
    // ACT Download the Credit Card Report Table
    await page.getByRole('button', { name: '' }).click();
    await page.waitForTimeout(1000);
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export to excel' }).last().click();
    const download = await downloadPromise;

    // ASSERT Verify the name of the downloaded file and delete it
    expect(download.suggestedFilename()).toMatch(/credit_card_types_report/);
    expect(download.suggestedFilename()).toMatch(/\.csv$/);
    await download.delete();

  });
});
