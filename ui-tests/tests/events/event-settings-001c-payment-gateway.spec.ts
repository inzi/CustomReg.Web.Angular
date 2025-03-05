import { test, expect, type Page } from '@playwright/test';
import { TestConfig } from '../shared/test-config';
import menuHelper from '../../menuHelper';
const fs = require('fs');

test.use({
  viewport: {
    height: 1024,
    width: 1920,
  },
});

let config: TestConfig = new TestConfig();
let menuItem = 'PaymentSettings';

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
  await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
});

test.describe('Event Settings Payment Gateways', { tag: '@create-master' }, () => {
  test.skip('should set the payment gateway to stripe account for admin', async ({ page }) => {
    await page.waitForSelector('.pw-currency-h3');
    //await page.waitForSelector('.pw-stripe-gateway-instead');
    await page.getByRole('button', { name: 'Use Stripe Account for admin' }).click();

    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
    await page.waitForTimeout(500);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
    await page.waitForTimeout(500);
    await expect(page.locator('h1')).toContainText('Connected To Stripe');
    await expect(page.locator('app-payment')).toContainText('Account for admin admin (customregtim@gmail.com)');
  });

  test.skip('should set the payment gateway to the test account', async ({ page }) => {
    // await page.waitForSelector('.pw-currency-h3');
    await page.waitForSelector('.pw-stripe-gateway-instead');
    await page.locator('.pw-stripe-gateway-instead').click();

    await page.locator('label').filter({ hasText: 'Test Gateway' }).locator('span').click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Save' }).click();

    await page.waitForTimeout(50);
    await page.getByRole('button', { name: 'Yes' }).click();

    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
    await page.waitForTimeout(500);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
    await page.waitForTimeout(500);
    await expect(page.getByLabel('Test Gateway')).toBeChecked();
  });
});
