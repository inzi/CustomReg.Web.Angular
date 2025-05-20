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

test.describe('Geographic Report', { tag: '@regression' }, () => {
  test('display geographic data and visualizations correctly', async ({ page }) => {
    // ARRANGE Navigate to Geographic Report
    await page.getByRole('link', { name: ' Reports ' }).click();
    await page.getByRole('link', { name: ' Geographic' }).click();

    // ACT Wait for the report to load
    await page.waitForTimeout(1000);

    // ASSERT Check for basic report elements
    // Verify the report title is present
    await expect(page.getByText('Geographic Report')).toBeVisible();

    // Verify the date range filter is present and empty by default
    await expect(page.getByPlaceholder('All Time')).toBeVisible();
    await expect(page.getByPlaceholder('All Time')).toBeEmpty();

    // Check for state/region data (Texas/United States are common test locations in the system)
    await expect(page.getByRole('cell', { name: 'Texas' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'United States' })).toBeVisible();
    
    // Verify the reset button is present
    await expect(page.getByRole('button', { name: ' Reset' })).toBeVisible();

    // Verify the maps are present and visible
    await expect(page.getByTestId('worldMap').getByRole('img')).toBeVisible();
    await expect(page.getByTestId('usMap').getByRole('img')).toBeVisible();
  });

  test('sort table data by state name and registrant count', async ({ page }) => {
    // ARRANGE Navigate to Geographic Report
    await page.getByRole('link', { name: ' Reports ' }).click();
    await page.getByRole('link', { name: ' Geographic' }).click();

    // ACT Alter to the sorting of the State table
    await page.getByRole('cell', { name: 'Country ' }).click();
    // Messes up other check for some reason. Not needed to pass this test, but worth noting.
    // await page.getByRole('cell', { name: 'Registrants ' }).first().click(); 

    await page.getByRole('cell', { name: 'State ' }).click();
    await page.getByRole('cell', { name: 'Registrants ' }).nth(1).click();
    
    // Wait for table to update after sorting
    await page.waitForTimeout(1000);
    
    // ASSERT Compare the counts by checking if the legend contains the same count as the table
    // Verify Oklahoma appears in the first row after sorting
    const firstRow = page.locator('table').nth(1).locator('tbody tr').first();
    await expect(firstRow).toBeVisible();
    const stateCell = firstRow.locator('td').first();
    
    await expect(stateCell).toHaveText('Oklahoma');
  });

  test('geographic report filters and reset filters', async ({ page }) => {
    // ARRANGE Navigate to Geographic Report
    await page.getByRole('link', { name: ' Reports ' }).click();
    await page.getByRole('link', { name: ' Geographic' }).click();

    // ACT Alter to the sorting of the State table
    await page.getByRole('combobox').selectOption('Attendee');
    await page.getByRole('combobox').selectOption('Exhibitor');

    await page.getByPlaceholder('All Time').click();
    await page.getByPlaceholder('All Time').fill('09/01/1890 - 09/04/1890');
    await page.getByPlaceholder('All Time').press('Enter');

    await page.getByRole('button', { name: 'Any Status ' }).click();
    await page.getByRole('menuitem', { name: 'Any Status' }).locator('a').click();
    await page.getByRole('button', { name: 'Any Status ' }).click();
    await page.getByText('Verified').click();
    await page.getByRole('button', { name: ' Verified ' }).click();
    await page.getByText('Registered').click();
    await page.getByRole('button', { name: ' Registered ' }).click();
    await page.getByText('Canceled').click();
    await page.getByRole('button', { name: ' Canceled ' }).click();
    await page.getByText('Blocked', { exact: true }).click();
    
    // ASSERT Compare the counts by checking if the legend contains the same count as the table
    await expect(page.getByPlaceholder('All Time')).toHaveValue('09/01/1890 - 09/04/1890');
    await expect(page.getByRole('combobox')).toHaveValue('Exhibitor');
    await expect(page.locator('report-filter-status')).toContainText('Blocked');

    await page.getByRole('button', { name: ' Reset' }).click();
    await page.waitForTimeout(1000);

    await expect(page.getByPlaceholder('All Time')).toBeEmpty();
    await expect(page.getByRole('combobox')).toContainText('Any TypeAttendeeExhibitor');
    await expect(page.locator('report-filter-status')).toContainText('Any Status');
  });

  test('download geographic reports', async ({ page }) => {
    // ARRANGE Navigate to Geographic Report
    await page.getByRole('link', { name: ' Reports ' }).click();
    await page.getByRole('link', { name: ' Geographic' }).click();

    // Wait for the page to load and tables to be visible
    await page.waitForSelector('table');
    await page.waitForTimeout(1000); // Give extra time for dynamic content

    // ACT & ASSERT Test Countries table export
    //await expect(page.getByRole('button', { name: ' Export to excel' }).nth(1)).toBeVisible();
    const countriesButton = page.getByRole('button', { name: ' Export to excel' }).nth(0);
    await countriesButton.waitFor({ state: 'visible' });
    
    const countriesDownloadPromise = page.waitForEvent('download');
    await countriesButton.click();
    const countriesDownload = await countriesDownloadPromise;

    // Verify Countries download
    expect(countriesDownload).toBeTruthy();
    expect(countriesDownload.suggestedFilename()).toContain('Geographic');
    expect(countriesDownload.suggestedFilename()).toContain('Countries');
    expect(countriesDownload.suggestedFilename()).toContain('.csv');
    
    // Save and verify Countries file
    const countriesDownloadPath = path.join(__dirname, 'downloads', countriesDownload.suggestedFilename());
    await countriesDownload.saveAs(countriesDownloadPath);
    const countriesStats = fs.statSync(countriesDownloadPath);
    expect(countriesStats.size).toBeGreaterThan(0);
    fs.unlinkSync(countriesDownloadPath);

    // ACT & ASSERT Test US States table export
    const statesButton = page.getByRole('button', { name: ' Export to excel' }).nth(1);
    await statesButton.waitFor({ state: 'visible' });
    await statesButton.scrollIntoViewIfNeeded();
    
    const statesDownloadPromise = page.waitForEvent('download');
    await statesButton.click();
    const statesDownload = await statesDownloadPromise;

    // Verify US States download
    expect(statesDownload).toBeTruthy();
    expect(statesDownload.suggestedFilename()).toContain('Geographic');
    expect(statesDownload.suggestedFilename()).toContain('States');
    expect(statesDownload.suggestedFilename()).toContain('.csv');
    
    // Save and verify US States file
    const statesDownloadPath = path.join(__dirname, 'downloads', statesDownload.suggestedFilename());
    await statesDownload.saveAs(statesDownloadPath);
    const statesStats = fs.statSync(statesDownloadPath);
    expect(statesStats.size).toBeGreaterThan(0);
    fs.unlinkSync(statesDownloadPath);
  });
});