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
let regex = new RegExp(config.eventName, 'g');
let menuItem = 'Attendees';

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);
  //console.log(config);

  regex = new RegExp(config.eventName, 'g');

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
  await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
});

test.describe('Attendee Registration', () => {
  test('should import Attendees from excel file', { tag: ['@regression', '@service-fees-and-taxes', '@fees-only', '@taxes-only'] }, async ({ page }) => {
    test.setTimeout(240000);
    // await page.getByRole('link', { name: ' Attendees' }).click();
    // await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Excel operations' }).click();
    await page.waitForTimeout(500);

    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.locator('span.ui-button-text.ui-clickable').filter({ hasText: 'Import from excel' }).click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles(path.join(__dirname, './data/ImportRegistrantsSampleFile.xlsx'));

    await page.waitForTimeout(1000);
    console.log('File uploaded, waiting for import to finish, this can take a while... (up to 2 minutes)');
    // wait for excel import to finish
    // await page.locator('#swal2-content:has-text("Registrant import process has been completed")').waitFor({ timeout: 120000 });
    await page.waitForTimeout(120000);

    await page.goto('/app/main/events');
    // check notification message
    await page.getByTestId('header_notification_bar').locator('i').first().click();

    await expect(page.getByTestId('header_notification_bar')).toContainText('Registrant import process has been completed successfully. All Registrants in file are imported.');
    await page.getByTestId('header_notification_bar').locator('i').first().click();
    // check event stats
    await page.locator(config.eventGoButtonLocator).click();
    await expect(page.getByTestId('kt_header_menu_wrapper').getByRole('heading')).toContainText(config.eventName);
    await page.locator('a').filter({ hasText: regex }).hover();
    await page.waitForTimeout(500);
    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
    await page.waitForTimeout(500);
    await expect(page.locator('widget-high-level')).toContainText('100');
    await expect(page.locator('ngx-charts-advanced-legend')).toContainText('67');
    await expect(page.locator('ngx-charts-advanced-legend')).toContainText('33');
    await expect(page.getByRole('table')).toContainText('George Buchanan');
    await expect(page.getByRole('table')).toContainText('Risus Corp.');
    await expect(page.getByRole('table')).toContainText('Attendee');
    await expect(page.getByRole('table')).toContainText('Nita Nash');
    await expect(page.getByRole('table')).toContainText('Diam Proin LLP');
    await expect(page.getByRole('table')).toContainText('Exhibitor');
  });

  test('should import proper values from excel file', { tag: ['@regression', '@service-fees-and-taxes', '@fees-only', '@taxes-only'] }, async ({ page }) => {
    await page.getByRole('link', { name: ' Attendees' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('cell', { name: 'George' }).click();
    await expect(page.locator('registrant-details')).toContainText('George Buchanan');
    await expect(page.locator('registrant-details')).toContainText('Risus Corp.');
    await expect(page.locator('registrant-details')).toContainText('testuser200@customreg.com');
    await expect(page.locator('address')).toContainText('755-1867 Sociis Ave Bozeman Montana 68-362 United States');
    await expect(page.locator('registrant-details')).toContainText('1 (771) 384-4855');
    await expect(page.locator('registrant-manage-products')).toContainText('One Day');
    await expect(page.locator('registrant-manage-products')).toContainText('Grand Total: $0.00');
    await expect(page.getByTestId('kt_wrapper').getByRole('paragraph')).toContainText('No payments');
    await expect(page.locator('registrant-details')).toContainText('Paid In Full');
  });
});
