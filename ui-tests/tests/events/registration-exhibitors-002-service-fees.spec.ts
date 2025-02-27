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
let menuItem = 'Exhibitors';

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);
  //console.log(config);

  regex = new RegExp(config.eventName, 'g');

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
  await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
});

test.describe('Exhibitor Registration', { tag: '@fees-only' }, () => {
  test('Should add an exhibitor staff member for free based on free allotment', async ({ page }) => {
    await page.waitForTimeout(300);
    await page.getByRole('cell', { name: 'Epic Widgets, Inc.' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Staff Member' }).click();
    await page.waitForTimeout(500);
    await page.locator('#email').click();
    await page.locator('#email').fill('test270@customreg.com');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.waitForTimeout(500);
    await page.locator('#first-name').click();
    await page.locator('#first-name').fill('Test');
    await page.waitForTimeout(500);
    await page.locator('#last-name').click();
    await page.locator('#last-name').fill('Exhibitor 001');
    await page.waitForTimeout(500);
    await page.locator('#title').click();
    await page.locator('#title').fill('CEO');
    await page.waitForTimeout(500);
    await page.getByPlaceholder('(201) 555-').first().click();
    await page.getByPlaceholder('(201) 555-').first().fill('+12145551214');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('cell', { name: 'Exhibitor' }).locator('span').click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Go To Summary' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Register' }).click();
    await page.waitForTimeout(500);
    await expect(page.locator('#confirmation-page')).toContainText('Thanks for Registering!');
    await page.getByRole('button', { name: 'Close ' }).click();
    await page.waitForTimeout(500);
    await expect(page.locator('app-exhibiting-company-members')).toContainText('Test');
    await expect(page.locator('app-exhibiting-company-members')).toContainText('Exhibitor 001');
    await expect(page.getByRole('progressbar')).toContainText('1 / 1 Free');
    await expect(page.locator('app-exhibiting-company-members')).toContainText('0 / 10 Purchased');
  });

  test('Should add a paid exhibitor staff member based on free allotment used up', async ({ page }) => {
    await page.waitForTimeout(300);
    await page.waitForTimeout(500);
    await page.getByRole('cell', { name: 'Epic Widgets, Inc.' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Staff Member' }).click();
    await page.waitForTimeout(500);
    await page.locator('#email').click();
    await page.locator('#email').fill('test271@customreg.com');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.waitForTimeout(500);
    await page.locator('#first-name').click();
    await page.locator('#first-name').fill('Test');
    await page.waitForTimeout(500);
    await page.locator('#last-name').click();
    await page.locator('#last-name').fill('Exhibitor 002');
    await page.waitForTimeout(500);
    await page.locator('#title').click();
    await page.locator('#title').fill('Booth Staff');
    await page.waitForTimeout(500);
    await page.getByPlaceholder('(201) 555-').first().click();
    await page.getByPlaceholder('(201) 555-').first().fill('+12145551214');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.waitForTimeout(500);
    await expect(page.locator('products-radio-grid')).toContainText('$50.00');
    await page.getByRole('row', { name: 'Exhibitor $' }).locator('span').click();
    await page.waitForTimeout(500);
    await expect(page.locator('app-shopping-cart')).toContainText('Shopping Cart  Exhibitor  $50.00  Exhibitor fee  $5.00  SubTotal  for Test Exhibitor 002 $50.00  Taxes / Fees  $5.00  Paid  $0.00  Balance Due  $55.00');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Checkout ' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Pay' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Confirm Billing Address' }).click();
    await page.waitForTimeout(500);
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').click();
    await page.waitForTimeout(20);
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').fill('4111 1111 1111 1111');
    await page.waitForTimeout(500);
    await page.getByPlaceholder('MM ').click();
    await page.waitForTimeout(20);
    await page.getByPlaceholder('MM ').fill('06');
    await page.waitForTimeout(500);
    await page.getByPlaceholder(' YY').click();
    await page.waitForTimeout(20);
    await page.getByPlaceholder(' YY').fill('27');
    await page.waitForTimeout(500);
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').click();
    await page.waitForTimeout(20);
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').fill('123');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Pay Now' }).click();
    await page.waitForTimeout(500);
    await expect(page.locator('#confirmation-page')).toContainText('Thanks for Registering!');
    await page.getByRole('button', { name: 'Close ' }).click();
    await page.waitForTimeout(500);
    await expect(page.locator('app-exhibiting-company-members')).toContainText('Exhibitor 002');
    await expect(page.locator('app-exhibiting-company-members')).toContainText('1 / 1 Free');
    await expect(page.locator('app-exhibiting-company-members')).toContainText('1 / 10 Purchased');
  });

  test('Should add exhibitor with 20% Off Promo Code', async ({ page }) => {
    await page.waitForTimeout(300);
    await page.getByRole('cell', { name: 'Epic Widgets, Inc.' }).click();
    await page.getByRole('button', { name: ' Add Staff Member' }).click();
    await page.locator('#email').click();
    await page.locator('#email').fill('test272@customreg.com');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.locator('#first-name').click();
    await page.locator('#first-name').fill('Test');
    await page.locator('#last-name').click();
    await page.locator('#last-name').fill('Exhibitor 003');
    await page.locator('#title').click();
    await page.locator('#title').fill('Booth Staff');
    await page.getByPlaceholder('(201) 555-').first().click();
    await page.getByPlaceholder('(201) 555-').first().fill('+12145551212');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.locator('#promo-code').click();
    await page.locator('#promo-code').fill('JIM20OFF');
    await page.getByRole('row', { name: 'Exhibitor $50.00 (- $10.00)' }).locator('span').click();
    await page.getByRole('cell', { name: 'Lunch' }).locator('span').click();
    await page.getByRole('cell', { name: 'Lunch' }).locator('span').click();
    await expect(page.locator('products-radio-grid')).toContainText('$50.00 (- $10.00)');
    await expect(page.locator('app-shopping-cart')).toContainText('Shopping Cart  Exhibitor  $40.00  Exhibitor fee  $5.00  SubTotal  for Test Exhibitor 003 $40.00  Taxes / Fees  $5.00  Paid  $0.00  Balance Due  $45.00');
    await page.getByRole('button', { name: 'Checkout ' }).click();
    await page.waitForTimeout(500);
    await expect(page.locator('#summary-screen')).toContainText('Product ServiceFee Price Discount Amount Total Exhibitor $5.00 $50.00 $10.00 $40.00');
    await expect(page.locator('#summary-screen')).toContainText('SubTotal:  $40.00  Service Fee:  $5.00  Grand Total:  $45.00');
    await page.getByRole('button', { name: ' Pay' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Confirm Billing Address' }).click();
    await page.waitForTimeout(500);
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').click();
    await page.waitForTimeout(20);
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').fill('4111 1111 1111 1111');
    await page.waitForTimeout(500);
    await page.getByPlaceholder('MM ').click();
    await page.waitForTimeout(20);
    await page.getByPlaceholder('MM ').fill('06');
    await page.waitForTimeout(500);
    await page.getByPlaceholder(' YY').click();
    await page.waitForTimeout(20);
    await page.getByPlaceholder(' YY').fill('27');
    await page.waitForTimeout(500);
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').click();
    await page.waitForTimeout(20);
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').fill('123');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Pay Now' }).click();
    await page.waitForTimeout(500);
    await expect(page.locator('#confirmation-page')).toContainText('Thanks for Registering!');
    await page.getByRole('button', { name: 'Close ' }).click();
    await page.waitForTimeout(500);
    await expect(page.locator('app-exhibiting-company-members')).toContainText('Exhibitor 003');
    await expect(page.locator('app-exhibiting-company-members')).toContainText('1 / 1 Free');
    await expect(page.locator('app-exhibiting-company-members')).toContainText('2 / 10 Purchased');
  });
});
