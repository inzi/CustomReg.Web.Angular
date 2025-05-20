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

test.describe('Demographics Report', { tag: '@regression' }, () => {
  test('expand, collapse, and display demographic data correctly', async ({ page }) => {
    // ARRANGE Navigate to Demographics Report
    await page.getByRole('link', { name: ' Reports ' }).click();
    await page.getByRole('link', { name: ' Demographics' }).click();

    // ACT Expand and collapse different demographic questions
    await page.getByRole('button', { name: '' }).click();
    await expect(page.getByRole('cell', { name: 'Wheat' })).not.toBeVisible();

    await page.getByRole('button', { name: '' }).click();
    await page.getByRole('cell', { name: ' Do you like pretzels with' }).locator('i').click();

    // ASSERT Check that the correct demographic questions are visible
    await expect(page.getByRole('cell', { name: 'Wheat' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Stout' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Simcoe', exact: true })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'No' })).not.toBeVisible();
  });

  test('demographics report filters', async ({ page }) => {
    // ARRANGE Navigate to Demographics Report
    await page.getByRole('link', { name: ' Reports ' }).click();
    await page.getByRole('link', { name: ' Demographics' }).click();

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
    await page.locator('label').filter({ hasText: 'Show' }).locator('span').click();

    // ASSERT Check that filters are set correctly and are getting applied correctly
    await expect(page.getByText('No Demographic Answers')).toBeVisible();
    await page.getByRole('button', { name: ' Reset' }).click();
    await page.getByRole('combobox').selectOption('Attendee');
    await page.getByRole('button', { name: 'Any Status ' }).click();
    await page.getByText('Registered').click();
    await expect(page.getByRole('cell', { name: ' Do you like pretzels with' })).toBeVisible();
    await page.getByRole('button', { name: ' Reset' }).click();
    await expect(page.getByPlaceholder('All Time')).toBeEmpty();
    await expect(page.getByRole('combobox')).toContainText('Any TypeAttendeeExhibitor');
    await expect(page.locator('report-filter-status')).toContainText('Any Status');
    await expect(page.locator('label').filter({ hasText: 'Hide' }).locator('input')).toBeChecked();
    await expect(page.locator('label').filter({ hasText: 'Show' }).locator('input')).not.toBeChecked();
  });

  test('Demographics Report Export to Excel', async ({ page }) => {
    // ARRANGE Navigate to Demographics Report
    await page.getByRole('link', { name: ' Reports ' }).click();
    await page.getByRole('link', { name: ' Demographics' }).click();

    // ACT Download the Demographics Report Table
    await page.getByRole('button', { name: '' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: '' }).click();
    await page.waitForTimeout(500);
    const download6Promise = page.waitForEvent('download');
    await page.getByRole('button', { name: ' Export to excel' }).click();
    const download6 = await download6Promise;

    // ASSERT Verify the name of the downloaded file and delete it
    expect(download6.suggestedFilename()).toMatch(/demographics-report/);
    expect(download6.suggestedFilename()).toMatch(/\.csv$/);
    await download6.delete();

  });
});
