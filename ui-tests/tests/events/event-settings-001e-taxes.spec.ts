import { test, expect, type Page } from '@playwright/test';
import { TestConfig } from '../shared/test-config';
import menuHelper from '../../menuHelper';
const fs = require('fs');

test.use({
  viewport: {
    height: 1080,
    width: 1920,
  },
});

let config: TestConfig = new TestConfig();
let menuItem = 'GeneralSettings';

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
  await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
  //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
});

test.describe('Event Settings Taxes', { tag: ['@service-fees-and-taxes', '@taxes-only'] }, () => {
  test('Should set a 5% tax rate', async ({ page }) => {
    await page.locator('label').filter({ hasText: 'Enable Taxation' }).locator('span').click();
    await page.waitForTimeout(1000);
    await page.waitForSelector('input[name="defaultTaxationFeeLabel"]'); // wait for the input to appear
    await page.locator('input[name="taxationFeePercentage"]').click();
    await page.locator('input[name="taxationFeePercentage"]').fill('5', { force: true });
    await page.locator('input[name="taxationFeePercentage"]').blur();
    await page.waitForTimeout(1000);
    await page.locator('button[name="saveTaxationFeePercentage"]').click();
    await page.waitForTimeout(1000);

    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
    await page.waitForTimeout(1000);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
    //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
    await page.waitForTimeout(1000);
    await expect(page.locator('label').filter({ hasText: 'Enable Taxation' }).locator('span')).toBeChecked();
    await expect(page.locator('input[name="defaultTaxationFeeLabel"]')).toHaveValue('Tax');
    await expect(page.locator('input[name="taxationFeePercentage"]')).toHaveValue('5');
  });
});
