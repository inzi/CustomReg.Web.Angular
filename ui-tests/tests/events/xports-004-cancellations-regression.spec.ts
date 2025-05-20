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
let menuItem = 'Exports';

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);

  // Expands event menu
  await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);

  // Set an attendee to be cancelled
  await page.getByRole('link', { name: ' Attendees' }).click();
  await page.getByRole('cell', { name: 'EDU Attendee 02' }).click();
  await page.getByRole('button', { name: ' Registered ' }).click();
  await page.getByText('Canceled').click();

  

  // Expands event menu
  await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);

  // Navigate to the cancellations export page
  await page.getByRole('link', { name: ' Exports ' }).click();
  await page.getByRole('link', { name: ' Cancellations' }).click();
});

test.afterEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);

  // Expands event menu
  await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);

  // Disable attendee from being cancelled. Either keep at the end of the final cancellation test or remove entirely after cancellation tests have been made.
  await page.getByRole('link', { name: ' Attendees' }).click();
  await page.getByRole('cell', { name: 'EDU Attendee 02' }).click();
  await page.getByRole('button', { name: ' Canceled ' }).click();
  await page.getByText('Registered', { exact: true }).click();
  await page.getByRole('button', { name: 'Yes' }).click();
});

test.describe('Cancellations Export', { tag: '@regression' }, () => {
    test('all, none, and disable export to excel button functionality', async ({ page }) => {
        // ARRANGE None needed after beforeEach

        // ACT Enable and disable all columns
        await page.getByRole('button', { name: 'All' }).click();
        await page.getByRole('button', { name: 'None' }).click();

        // ASSERT Check that table has NOT appeared, and export button is disabled
        await expect(page.locator('wj-flex-grid > div > div').first()).not.toBeVisible();

        await expect(page.getByRole('button', { name: 'Export' })).toBeDisabled();
    });

    test('export to excel button download functionality', async ({ page }) => {
        // ARRANGE None needed after beforeEach
  
        // ACT Enable some columns and click "Export to Excel" button
        await page.locator('label').filter({ hasText: 'Confirmation Number' }).locator('span').click();
        await page.locator('label:nth-child(5) > span').first().click();
        await page.locator('label').filter({ hasText: 'Payment Status' }).locator('span').click();
        await page.locator('label').filter({ hasText: 'Total Paid' }).locator('span').click();
        await page.locator('label').filter({ hasText: 'Package Name' }).locator('span').click();
        await page.locator('label').filter({ hasText: 'Quantity' }).locator('span').click();
        
        
        const downloadPromise = page.waitForEvent('download');
        await page.getByRole('button', { name: ' Export to excel' }).click();
        const download = await downloadPromise;

        // ASSERT Check that Export to Excel button is enabled and download has occurred
        await expect(page.locator('wj-flex-grid > div > div').first()).toBeVisible();
      
        await expect(page.getByRole('button', { name: 'Export' })).toBeEnabled();

        expect(download).toBeTruthy();
        expect(download.suggestedFilename()).toContain('.xlsx');

        // Save and verify file exists
        const filePath = './downloads/' + download.suggestedFilename();
        await download.saveAs(filePath);

        fs.access(filePath, fs.constants.F_OK, (err: any) => {
            if (err) {
                expect(false).toBeTruthy();
            } else {
                expect(true).toBeTruthy();
            }
        });

        // Clean up - delete the downloaded file
        fs.unlink(filePath, (err: any) => {
            if (err) {
              console.error('Error deleting file:', err);
            }
        });

    });
});