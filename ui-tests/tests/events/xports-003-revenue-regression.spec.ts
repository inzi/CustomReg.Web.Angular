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
});

test.describe('Revenue Export', { tag: '@regression' }, () => {
    test('verify table is populated', async ({ page }) => {
        // ARRANGE Navigate to Export By Selection
        await page.getByRole('link', { name: ' Exports ' }).click();
        await page.getByRole('link', { name: ' Revenue' }).click();
    
        // ACT Nothing to ACT on
    
        // ASSERT Check that table is populated
        await expect(page.getByRole('gridcell', { name: 'Test Attendee 207', exact: true })).toBeVisible();
        await expect(page.getByRole('gridcell', { name: 'Charged Test Attendee 207\'s' })).toBeVisible();
        await expect(page.getByRole('gridcell', { name: '207', exact: true })).toBeVisible();
    });
  
    test('revenue export button download', async ({ page }) => {
        // ARRANGE Navigate to Export By Selection
        await page.getByRole('link', { name: ' Exports ' }).click();
        await page.getByRole('link', { name: ' Revenue' }).click();

        // ACT Click Export button
        const downloadPromise = page.waitForEvent('download');
        await page.getByRole('button', { name: ' Export to excel' }).click();
        const download = await downloadPromise;

        // ASSERT Check that export button is enabled and download functionality works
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
