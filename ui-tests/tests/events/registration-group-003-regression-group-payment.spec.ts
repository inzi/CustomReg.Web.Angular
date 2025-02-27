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

test.describe('Payment Portal', { tag: '@regression' }, () => {
  test('should pay via payment portal', async ({ page }) => {
    await page.getByRole('link', { name: ' Attendees' }).click();
    await page.getByRole('button', { name: ' Add New Attendee' }).click();
    await page.waitForTimeout(500);
    await page.locator('#email').click();
    await page.locator('#email').fill('test300@customreg.com');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.locator('#first-name').click();
    await page.locator('#first-name').fill('Test 300');
    await page.locator('#last-name').click();
    await page.locator('#last-name').fill('Attendee 300');
    await page.locator('#company-name').click();
    await page.locator('#company-name').fill('Many Widgets We Have');
    await page.locator('#title').click();
    await page.locator('#title').fill('Attendee');
    await page.locator('app-address-input').getByRole('textbox').first().click();
    await page.locator('app-address-input').getByRole('textbox').first().fill('123 Any Street');
    await page.locator('app-address-input').getByRole('textbox').nth(2).click();
    await page.locator('app-address-input').getByRole('textbox').nth(2).fill('Flower Mound');
    await page.getByRole('combobox').first().selectOption('Texas');
    await page.locator('app-address-input').getByRole('textbox').nth(3).click();
    await page.locator('app-address-input').getByRole('textbox').nth(3).fill('75028');
    await page.locator('demographics-dropdown').getByRole('combobox').selectOption('Wheat');
    await page.locator('form-field').filter({ hasText: '* Phone' }).getByPlaceholder('(201) 555-').click();
    await page.keyboard.type('2145551312');
    await page.locator('form-field').filter({ hasText: 'Mobile Phone' }).getByPlaceholder('(201) 555-').click();
    await page.keyboard.type('2145551313');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.getByRole('row', { name: 'Full Conference $' }).locator('span').click();
    await expect(page.locator('app-shopping-cart')).toContainText('Full Conference');
    await expect(page.locator('app-shopping-cart')).toContainText('$50.00');
    await page.getByRole('button', { name: ' Add Another Person ' }).click();
    await page.locator('#email').click();
    await page.locator('#email').fill('test301@customreg.com');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.locator('#first-name').click();
    await page.locator('#first-name').fill('Test 301');
    await page.locator('#last-name').click();
    await page.locator('#last-name').fill('Attendee 301');
    await page.locator('#title').click();
    await page.locator('#title').fill('Attendee');
    await page.locator('demographics-dropdown').getByRole('combobox').selectOption('Wheat');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.getByRole('row', { name: 'Full Conference $' }).locator('span').click();
    await expect(page.locator('app-shopping-cart-multireg')).toContainText('Group Registration');
    await expect(page.locator('app-shopping-cart-multireg')).toContainText('Test 300 Attendee 300 $50.00 Test 301 Attendee 301 $50.00 Subtotal $100.00');
    await page.getByRole('button', { name: 'Checkout ' }).click();
    await expect(page.locator('#summary-screen')).toContainText('Product Price Test 300 Attendee 300 Full Conference $50.00 Test 301 Attendee 301 Full Conference $50.00');
    await expect(page.locator('#summary-screen')).toContainText('Subtotal: $100.00 Group Registration Discount: -$10.00 Grand Total: $90.00');
    await page.getByPlaceholder('Email Address for Group').click();
    await page.getByPlaceholder('Email Address for Group').fill('test300@customreg.com');
    await page.getByRole('button', { name: 'Register without Payment' }).click();
    await expect(page.getByTestId('confirmation-page')).toContainText('Thanks for Registering!');

    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.openMenuItem('AttendeeGroups', page, config.eventSafeCssName);
    await page.getByRole('cell', { name: 'test300@customreg.com' }).click();

    const page1Promise = page.waitForEvent('popup');
    await page.getByRole('link', { name: 'Group Payment Url ' }).click();
    const page1 = await page1Promise;
    await expect(page1.getByRole('table')).toContainText('Test 300 Attendee 300');
    await page1.getByRole('cell', { name: 'Full Conference' }).first().click();
    await expect(page1.getByRole('table')).toContainText('Test 301 Attendee 301');
    await expect(page1.locator('tfoot')).toContainText('$90.00');
    await page1.getByRole('button', { name: ' Pay' }).click();
    await page1.getByRole('button', { name: ' Confirm Billing Address' }).click();
    await page1.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').click();
    await page1.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').fill('4111 1111 1111 1111');
    await page1.getByPlaceholder('MM ').click();
    await page1.getByPlaceholder('MM ').fill('06');
    await page1.getByPlaceholder(' YY').click();
    await page1.getByPlaceholder(' YY').fill('27');
    await page1.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').click();
    await page1.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').fill('123');
    await page1.getByRole('button', { name: 'Pay Now' }).click();
    await expect(page1.getByTestId('swal2-title')).toContainText('Payed successfully.');
    await page1.getByRole('button', { name: 'Ok' }).click();
    await expect(page1.locator('group-payment')).toContainText('Paid In Full');
    await page.getByRole('cell', { name: 'test300@customreg.com' }).click();
    await expect(page.locator('app-manage-payments')).toContainText('CC Purchase');
    await expect(page.locator('app-manage-payments')).toContainText('$90.00');
    await expect(page.locator('app-group-details')).toContainText('Paid In Full');
  });
});
