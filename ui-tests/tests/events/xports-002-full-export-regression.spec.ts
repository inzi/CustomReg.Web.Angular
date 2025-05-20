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

test.describe('Full Export', { tag: '@regression' }, () => {
  test('all, none, and disabled export buttons', async ({ page }) => {
    // ARRANGE Navigate to Export By Selection
    await page.getByRole('link', { name: ' Exports ' }).click();
    await page.getByRole('link', { name: ' Full Export' }).click();

    // ACT Enable and disable all columns
    await page.getByRole('button', { name: 'All' }).click();
    await page.getByRole('button', { name: 'None' }).click();

    // ASSERT Check that table has NOT appeared, and export button is disabled
    await expect(page.locator('wj-flex-grid > div > div').first()).not.toBeVisible();

    await expect(page.getByRole('button', { name: 'Export' })).toBeDisabled();
  });

  test('save and load export settings', async ({ page }) => {
    // ARRANGE Navigate to Export By Selection
    await page.getByRole('link', { name: ' Exports ' }).click();
    await page.getByRole('link', { name: ' Full Export' }).click();

    // ACT Select Boxes, save,load export settings
    // Select only some boxes
    await page.locator('label').filter({ hasText: 'Promo Code' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Confirmation Number' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Registration Form' }).locator('span').click();
    await page.locator('label:nth-child(6) > span').first().click();
    await page.locator('label:nth-child(7) > span').click();
    await page.locator('label').filter({ hasText: 'Payment Status' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Day Registered' }).locator('span').click();
    await page.locator('label:nth-child(14) > span').click();
    await page.locator('label:nth-child(15) > span').click();
    await page.locator('label').filter({ hasText: 'First Name on Badge' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Last Name on Badge' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Full Name' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Credentials' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Title' }).locator('span').click();
    await page.locator('label:nth-child(22) > span').click();
    await page.locator('label:nth-child(24) > span').click();
    await page.locator('label').filter({ hasText: 'Phone (E.164)' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Address Line 1' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Address City' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Address State / Province /' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Address Zip / Postal Code' }).locator('span').click();
    await page.locator('label:nth-child(40) > span').click();
    await page.locator('label').filter({ hasText: 'Total Sales' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Balance Due' }).locator('span').click();
    await page.locator('div:nth-child(3) > .kt-checkbox > span').click();
    await page.locator('label').filter({ hasText: 'Package Name' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Package Total Price' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Package Sales Price' }).locator('span').click();
    await page.locator('div:nth-child(4) > .kt-portlet__body > .kt-checkbox-list > label > span').first().click();
    await page.locator('div:nth-child(4) > .kt-portlet__body > .kt-checkbox-list > label:nth-child(2) > span').click();
    await page.locator('label').filter({ hasText: 'Quantity' }).locator('span').click();
    await page.getByText('Sales Price', { exact: true }).click();
    await page.locator('.kt-portlet__body > .kt-checkbox-list > label:nth-child(6) > span').click();

    // Save the boxes that were just set
    await page.getByTestId('saveAs').click();
    await page.getByTestId('saveAs').fill('FullExportTest');
    await page.getByRole('button', { name: ' Save' }).click();

    // Refresh the page and load the export settings that were just saved
    await page.reload({ waitUntil: 'networkidle' });
    await page.getByTestId('button-basic').click();
    await page.getByRole('link', { name: 'FullExportTest' }).click();

    // ASSERT Verify that the export settings are loaded correctly
    // Check that the correct elements are visible in the table STOPPED AFTER LUNCH TOTAL. MAY OR MAY NOT ADD THE REST SINCE THEY
    await expect(page.getByText('Promo Code').nth(4)).toBeVisible();
    await expect(page.getByText('Confirmation Number').nth(2)).toBeVisible();
    await expect(page.getByText('Registration Form').nth(2)).toBeVisible();
    await expect(page.getByText('Type').nth(3)).toBeVisible();
    await expect(page.getByText('Status', { exact: true }).nth(2)).toBeVisible();
    await expect(page.getByText('Payment Status').nth(2)).toBeVisible();
    await expect(page.getByText('Day Registered').nth(2)).toBeVisible();
    await expect(page.getByText('First Name', { exact: true }).nth(2)).toBeVisible();
    await expect(page.getByText('Last Name', { exact: true }).nth(2)).toBeVisible();
    await expect(page.getByText('First Name on Badge').nth(2)).toBeVisible();
    await page.locator('[wj-part="root"]').click();
    await page.mouse.wheel(1000, 0);
    await expect(page.getByText('Last Name on Badge').nth(2)).toBeVisible();
    await expect(page.getByText('Full Name').nth(2)).toBeVisible();
    await expect(page.getByText('Credentials').nth(2)).toBeVisible();
    await expect(page.getByText('Title').nth(2)).toBeVisible();
    await expect(page.getByText('Email').nth(4)).toBeVisible();
    await expect(page.getByText('Company Name').nth(3)).toBeVisible();
    await expect(page.getByText('Phone (E.164)').nth(2)).toBeVisible();
    await expect(page.getByText('Address Line').nth(3)).toBeVisible();
    await expect(page.getByText('Address City').nth(2)).toBeVisible();
    await page.mouse.wheel(1000, 0);
    await expect(page.getByText('Address State / Province /').nth(2)).toBeVisible();
    await expect(page.getByText('Address Zip / Postal Code').nth(2)).toBeVisible();
    await expect(page.getByText('Notes').nth(4)).toBeVisible();
    await expect(page.getByText('Total Sales').nth(2)).toBeVisible();
    await expect(page.getByText('Balance Due').nth(2)).toBeVisible();
    await expect(page.getByText('Package Name').nth(2)).toBeVisible();
    await expect(page.getByText('Package Sale Date').nth(2)).toBeVisible();
    await page.mouse.wheel(1000, 0);
    await expect(page.getByText('Package Sales Price').nth(2)).toBeVisible();
    await expect(page.getByText('Package Total Price').nth(2)).toBeVisible();
    await expect(page.getByText('Keynote').nth(2)).toBeVisible();
    await expect(page.getByText('Keynote').nth(3)).toBeVisible();
    await expect(page.getByText('Keynote Quantity').nth(1)).toBeVisible();
    await expect(page.getByText('Keynote Sales Price').nth(1)).toBeVisible();
    await expect(page.getByText('Keynote Total Price').nth(1)).toBeVisible();
    await page.mouse.wheel(1000, 0);
    await expect(page.getByText('Lunch', { exact: true }).nth(2)).toBeVisible();
    await expect(page.getByText('Lunch', { exact: true }).nth(3)).toBeVisible();
    await expect(page.getByText('Lunch Quantity').nth(1)).toBeVisible();
    await expect(page.getByText('Lunch Sales Price').nth(1)).toBeVisible();
    await expect(page.getByText('Lunch Total Price').nth(1)).toBeVisible();
    await page.mouse.wheel(1000, 0);
    await expect(page.getByText('T-Shirt', { exact: true }).nth(2)).toBeVisible();
    await expect(page.getByText('T-Shirt', { exact: true }).nth(3)).toBeVisible();
    await expect(page.getByText('T-Shirt Quantity').nth(1)).toBeVisible();
    await expect(page.getByText('T-Shirt Sales Price').nth(1)).toBeVisible();
    await expect(page.getByText('T-Shirt Total Price').nth(1)).toBeVisible();
    // await expect(page.getByText('Add a Guest', { exact: true }).nth(2)).toBeVisible();
    // await expect(page.getByText('Add a Guest', { exact: true }).nth(3)).toBeVisible();
    // await expect(page.getByText('Add a Guest Quantity').nth(1)).toBeVisible();
    // await expect(page.getByText('Add a Guest Sales Price').nth(1)).toBeVisible();
    // await expect(page.getByText('Add a Guest Total Price').nth(1)).toBeVisible();

    // Check that some of the columns are not visible
    await expect(page.getByText('Id', { exact: true }).nth(2)).not.toBeVisible();
    await expect(page.getByText('Member Number').nth(2)).not.toBeVisible();
    await expect(page.getByText('Days Out').nth(2)).not.toBeVisible();
    await expect(page.getByText('Weeks Out').nth(2)).not.toBeVisible();
    await expect(page.getByText('Total Paid').nth(2)).not.toBeVisible();
    await expect(page.getByText('Package Discount Amount').nth(2)).not.toBeVisible();
  });

  test('delete saved export settings', async ({ page }) => {
    // ARRANGE Navigate to Export By Selection
    await page.getByRole('link', { name: ' Exports ' }).click();
    await page.getByRole('link', { name: ' Full Export' }).click();

    // ACT Enable certain columns, save them, confirm it saved, then delete it
    await page.locator('label').filter({ hasText: 'Confirmation Number' }).locator('span').click();
    await page.locator('label:nth-child(7) > span').click();
    await page.locator('label:nth-child(14) > span').click();
    await page.locator('label:nth-child(15) > span').click();
    await page.locator('label').filter({ hasText: 'Total Sales' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'OrderID' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Package Name' }).locator('span').click();
    await page.locator('div:nth-child(4) > .kt-portlet__body > .kt-checkbox-list > label > span').first().click();
    await page.locator('label').filter({ hasText: 'Demographic Answers' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Mobile Phone' }).locator('span').click();
    await page.getByTestId('saveAs').click();
    await page.getByTestId('saveAs').fill('DeleteTest');
    await page.getByRole('button', { name: ' Save' }).click();
    await page.getByTestId('button-basic').click();
    await page.getByRole('link', { name: 'Default' }).click();
    await page.getByTestId('button-basic').click();
    await page.getByRole('link', { name: 'DeleteTest' }).click();
    await page.getByRole('button', { name: '' }).click();
    await page.getByRole('button', { name: 'Yes' }).click();

    // ASSERT Check that the export settings are deleted
    await page.getByTestId('button-basic').click();
    await expect(page.getByRole('link', { name: 'DeleteTest' })).not.toBeVisible();
  });

  test('export button download', async ({ page }) => {
    // ARRANGE Navigate to Export By Selection
    await page.getByRole('link', { name: ' Exports ' }).click();
    await page.getByRole('link', { name: ' Full Export' }).click();

    // ACT Enable wanted columns, and click export button
    await page.locator('label').filter({ hasText: 'Confirmation Number' }).locator('span').click();
    await page.locator('label:nth-child(14) > span').click();
    await page.locator('label:nth-child(15) > span').click();
    await page.locator('label').filter({ hasText: 'Total Sales' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'OrderID' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Package Name' }).locator('span').click();
    await page.locator('div:nth-child(4) > .kt-portlet__body > .kt-checkbox-list > label > span').first().click();
    await page.locator('label').filter({ hasText: 'Demographic Answers' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Mobile Phone' }).locator('span').click();
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: ' Export to excel' }).click();
    const download = await downloadPromise;

    // ASSERT Verify correct file was downloaded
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
