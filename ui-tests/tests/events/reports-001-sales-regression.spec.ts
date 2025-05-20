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

test.describe('Sales Report', { tag: '@regression' }, () => {
    test('sales report filters', async ({ page }) => {
      // ARRANGE Navigate to Demographics Report
      await page.getByRole('link', { name: ' Reports ' }).click();
      await page.getByRole('link', { name: ' Sales' }).click();
  
      // ACT Set filters
      await page.getByPlaceholder('All Time').click();
      await page.getByPlaceholder('All Time').fill('09/01/1890 - 09/04/1890');
      await page.getByPlaceholder('All Time').press('Enter');

      await page.getByRole('combobox').selectOption('Exhibitor');
        
      await page.getByRole('button', { name: 'Any Status ' }).click();
      await page.getByText('Verified').click();
      await page.getByRole('button', { name: ' Verified ' }).click();
      await page.getByText('Canceled').click();
      await page.getByRole('button', { name: ' Canceled ' }).click();
      await page.getByText('Blocked', { exact: true }).click();

      // ASSERT Check that filters are set correctly and are getting applied correctly
      await expect(page.locator('div:nth-child(2) > div > div > .kt-portlet__head').first()).not.toBeVisible();
    
      await page.getByRole('button', { name: ' Reset' }).click();
      await page.getByRole('combobox').selectOption('Attendee');
      await page.getByRole('button', { name: 'Any Status ' }).click();
      await page.getByText('Registered').click();
      await expect(page.locator('div:nth-child(2) > div > div > .kt-portlet__head').first()).toBeVisible();
    
      await page.getByRole('button', { name: ' Reset' }).click();
      await expect(page.getByPlaceholder('All Time')).toBeEmpty();
      await expect(page.getByRole('combobox')).toContainText('Any TypeAttendeeExhibitor');
      await expect(page.locator('report-filter-status')).toContainText('Any Status');
    });

    test('drill down/up buttons', async ({ page }) => {
        // ARRANGE Navigate to Demographics Report
        await page.getByRole('link', { name: ' Reports ' }).click();
        await page.getByRole('link', { name: ' Sales' }).click();

        await expect(page.getByRole('cell', { name: 'Price' }).first()).not.toBeVisible();
        await expect(page.getByRole('cell', { name: 'Price' }).nth(1)).not.toBeVisible();
    
        // ACT Click on drill down buttons
        await page.getByRole('button', { name: '' }).first().click();
        await page.getByRole('button', { name: '' }).click();
  
        // ASSERT Check that menu has drilled down/up
        await expect(page.getByRole('cell', { name: 'Price' }).first()).toBeVisible();
        await expect(page.getByRole('cell', { name: 'Price' }).nth(1)).toBeVisible();
        
        await page.getByRole('button', { name: '' }).first().click();
        await page.getByRole('button', { name: '' }).click();

        await expect(page.getByRole('cell', { name: 'Price' }).first()).not.toBeVisible();
        await expect(page.getByRole('cell', { name: 'Price' }).nth(1)).not.toBeVisible();
    });

    test('collapsed packages table export', async ({ page }) => {
      // ARRANGE Navigate to Demographics Report
      await page.getByRole('link', { name: ' Reports ' }).click();
      await page.getByRole('link', { name: ' Sales' }).click();
  
      // ACT Download the collapsed version of the packages table
      const download1Promise = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Export to excel' }).first().click();
      const download1 = await download1Promise;

      // ASSERT Verify the name of the downloaded file and delete it
      expect(download1.suggestedFilename()).toBe('packages_report_collapsed.csv');
      await download1.delete();

    });

  test('expanded packages table export', async ({ page }) => {
    // ARRANGE Navigate to Demographics Report
    await page.getByRole('link', { name: ' Reports ' }).click();
    await page.getByRole('link', { name: ' Sales' }).click();

    // ACT Download the expanded version of the packages table
    await page.getByRole('button', { name: '' }).first().click();
    const download3Promise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export to excel' }).first().click();
    const download3 = await download3Promise;

    // ASSERT Verify the name of the downloaded file and delete it
    expect(download3.suggestedFilename()).toBe('packages_report_expanded.csv');
    await download3.delete();

  });

  test('collapsed selections table export', async ({ page }) => {
    // ARRANGE Navigate to Demographics Report
    await page.getByRole('link', { name: ' Reports ' }).click();
    await page.getByRole('link', { name: ' Sales' }).click();

    // ACT Download the collapsed version of the selections table
    const download4Promise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export to excel' }).nth(1).click();
    const download4 = await download4Promise;

    // ASSERT Verify the name of the downloaded file and delete it
    expect(download4.suggestedFilename()).toBe('selections_report_collapsed.csv');
    await download4.delete();

  });

  test('expanded selections table export', async ({ page }) => {
    // ARRANGE Navigate to Sales Report
    await page.getByRole('link', { name: ' Reports ' }).click();
    await page.getByRole('link', { name: ' Sales' }).click();

    // ACT Download the expanded version of the selections table
    await page.getByRole('button', { name: '' }).last().click();
    const download5Promise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export to excel' }).nth(1).click();
    const download5 = await download5Promise;

    // ASSERT Verify the name of the downloaded file and delete it
    expect(download5.suggestedFilename()).toBe('selections_report_expanded.csv');
    await download5.delete();

  });
});