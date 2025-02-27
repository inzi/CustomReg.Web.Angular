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

test.describe('Event Settings Service Fees', { tag: ['@service-fees-and-taxes', '@fees-only'] }, () => {
  test('Should set a $5 service fee', async ({ page }) => {
    await page.locator('label').filter({ hasText: 'Enable Service Fees' }).locator('span').click();
    await page.waitForSelector('input[name="serviceFeeDescription"]'); // wait for the input to appear
    await page.getByTestId('serviceFeefixedorpercentage1').check();
    await page.waitForTimeout(500);
    await page.locator('input[name="serviceFee"]').click();
    await page.locator('input[name="serviceFee"]').fill('5');
    await page.locator('input[name="serviceFee"]').blur();
    await page.waitForTimeout(500);
    await page.locator('button[name="saveServiceFee"]').waitFor();
    await page.locator('button[name="saveServiceFee"]').click();
    await page.waitForTimeout(500);

    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).waitFor();
    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
    await page.waitForTimeout(500);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
    //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
    await page.waitForTimeout(500);
    await expect(page.locator('input[name="serviceFeeDescription"]')).toHaveValue('Service Fee');
    await expect(page.getByTestId('serviceFeefixedorpercentage1')).toBeChecked();
    await expect(page.locator('input[name="serviceFee"]')).toHaveValue('5');
  });
});
