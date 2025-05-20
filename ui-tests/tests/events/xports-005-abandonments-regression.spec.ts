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

test.describe('Abandonments Export', { tag: '@regression' }, () => {
    test('check table is not visible and export button is disabled when no form option is selected', async ({ page }) => {
        // ARRANGE Navigate to Export By Abandonments
        await page.getByRole('link', { name: ' Exports ' }).click();
        await page.getByRole('link', { name: ' Abandonments' }).click();
    
        // ACT Nothing to ACT on
    
        // ASSERT Check that table has NOT appeared, and export button is disabled
        await expect(page.locator('wj-flex-grid > div > div').first()).not.toBeVisible();

        await expect(page.getByRole('button', { name: 'Export' })).toBeDisabled();
    });

    // This test is set to be skipped but should work if an attendee is set to abandoned status
    test('export to excel button download functionality', async ({ page }) => {
        // ARRANGE Navigate to Export By Abandonments
        await page.getByRole('link', { name: ' Exports ' }).click();
        await page.getByRole('link', { name: ' Abandonments' }).click();
    
        // ACT Select Online Registration form option and click "Export to Excel" button
        await page.getByRole('combobox').selectOption({ label: 'Online Registration' });

        const downloadPromise = page.waitForEvent('download');
        await page.getByRole('button', { name: ' Export to excel' }).click();
        const download = await downloadPromise;
    
        // ASSERT Check that table has NOT appeared, and export button is disabled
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

    test('make new abandonment and delete it', async ({ page }) => {
      // ARRANGE Make a new abandonment and navigate to Export By Abandonments
      await page.goto(config.registrationLink);
      await page.getByTestId('email').click();
      await page.getByTestId('email').fill('SillyBilly@Billy.silly');
      await page.getByRole('button', { name: 'Next Step' }).click();
      await page.getByTestId('first-name').click();
      await page.getByTestId('first-name').fill('Silly');
      await page.getByTestId('last-name').click();
      await page.getByTestId('last-name').fill('Billy');
      await page.getByTestId('company-name').click();
      await page.getByTestId('company-name').fill('Silly Billy Inc.');
      await page.getByTestId('title').click();
      await page.getByTestId('title').fill('CEO');
      
      // Navigate back to event dashboard
      await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);

      // Expands event menu
      await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);
      
      // Navigate to Abandonments export page
      await page.getByRole('link', { name: ' Exports ' }).click();
      await page.getByRole('link', { name: ' Abandonments' }).click();
  
      // ACT Delete the abandonment
      await page.getByRole('combobox').selectOption({ label: 'Online Registration' });

      await page.getByRole('gridcell', { name: 'SillyBilly@Billy.silly' }).click();
      await page.getByRole('button', { name: ' Delete' }).click();
      await expect(page.getByTestId('swal2-content')).toContainText('Delete Abandonment: SillyBilly@Billy.silly');
      await page.getByRole('button', { name: 'Yes' }).click();
  
      // ASSERT Check that abandonment is deleted
      await page.reload();
      await page.getByRole('combobox').selectOption({ label: 'Online Registration' });
      
      // Wait for table to finish loading
      await page.waitForSelector('wj-flex-grid > div > div', { state: 'visible' });
      await page.waitForTimeout(1000);
      
      await expect(page.getByRole('gridcell', { name: 'SillyBilly@Billy.silly' })).not.toBeVisible();
      await expect(page.getByRole('gridcell', { name: 'Silly Billy Inc.' })).not.toBeVisible();
      await expect(page.getByRole('gridcell', { name: 'Silly', exact: true })).not.toBeVisible();
      await expect(page.getByRole('gridcell', { name: 'Billy', exact: true })).not.toBeVisible();
  });
});