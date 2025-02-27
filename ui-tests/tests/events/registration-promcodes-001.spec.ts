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

test.describe('Auto Apply Promcode', { tag: '@regression' }, () => {
  test('should add 10% off promo code for edu email domains', async ({ page }) => {
    await menuHelper.openMenuItem('PromoCodesSettings', page, config.eventSafeCssName, 'EventSettings');
    await page.getByRole('button', { name: ' Add or Edit Code' }).click();
    await page.waitForTimeout(500);
    await page.locator('input[name="code"]').click();
    await page.locator('input[name="code"]').fill('EDU10OFF');
    await page.waitForTimeout(500);
    await page.locator('input[name="type"]').click();
    await page.locator('input[name="type"]').fill('Discount');
    await page.waitForTimeout(500);
    await page.locator('input[name="description"]').click();
    await page.locator('input[name="description"]').fill('10% Off EDU/ORG Attendees');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Package Discount' }).click();
    await page.waitForTimeout(500);
    await page
      .locator('div')
      .filter({ hasText: /^-- Choose a Package --ExhibitorFull ConferenceOne Day$/ })
      .getByRole('combobox')
      .selectOption('Full Conference');
    await page.waitForTimeout(500);
    await page.getByRole('spinbutton').nth(1).click();
    await page.getByRole('spinbutton').nth(1).fill('10');
    await page.waitForTimeout(500);
    await page
      .locator('div')
      .filter({ hasText: /^Dollars OffPercentage OffFixed Cost$/ })
      .getByRole('combobox')
      .selectOption('1');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Package Discount' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('combobox').nth(2).selectOption('One Day');
    await page.waitForTimeout(500);
    await page.getByRole('spinbutton').nth(2).click();
    await page.getByRole('spinbutton').nth(2).fill('10');
    await page.getByRole('combobox').nth(3).selectOption('1');
    await page.locator('label').filter({ hasText: 'Apply Based on Email Domains' }).locator('span').click();
    await page.locator('input[name="emailDomains"]').click();
    await page.locator('input[name="emailDomains"]').fill('.edu,.org');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Promo Code' }).click();
  });

  test('should add 10% off promo code for gov email domains', async ({ page }) => {
    await menuHelper.openMenuItem('PromoCodesSettings', page, config.eventSafeCssName, 'EventSettings');
    await page.getByRole('button', { name: ' Add or Edit Code' }).click();
    await page.waitForTimeout(500);
    await page.locator('input[name="code"]').click();
    await page.locator('input[name="code"]').fill('GOV10OFF');
    await page.waitForTimeout(500);
    await page.locator('input[name="type"]').click();
    await page.locator('input[name="type"]').fill('Discount');
    await page.waitForTimeout(500);
    await page.locator('input[name="description"]').click();
    await page.locator('input[name="description"]').fill('10% Off GOV Attendees');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Package Discount' }).click();
    await page.waitForTimeout(500);
    await page
      .locator('div')
      .filter({ hasText: /^-- Choose a Package --ExhibitorFull ConferenceOne Day$/ })
      .getByRole('combobox')
      .selectOption('Full Conference');
    await page.waitForTimeout(500);
    await page.getByRole('spinbutton').nth(1).click();
    await page.getByRole('spinbutton').nth(1).fill('10');
    await page.waitForTimeout(500);
    await page
      .locator('div')
      .filter({ hasText: /^Dollars OffPercentage OffFixed Cost$/ })
      .getByRole('combobox')
      .selectOption('1');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Package Discount' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('combobox').nth(2).selectOption('One Day');
    await page.waitForTimeout(500);
    await page.getByRole('spinbutton').nth(2).click();
    await page.getByRole('spinbutton').nth(2).fill('10');
    await page.getByRole('combobox').nth(3).selectOption('1');
    await page.locator('label').filter({ hasText: 'Apply Based on Email Domains' }).locator('span').click();
    await page.locator('input[name="emailDomains"]').click();
    await page.locator('input[name="emailDomains"]').fill('.gov');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Promo Code' }).click();
  });

  test('should assert promo codes were saved', async ({ page }) => {
    await menuHelper.openMenuItem('PromoCodesSettings', page, config.eventSafeCssName, 'EventSettings');
    await page.waitForTimeout(1000);
    await expect(page.getByRole('grid')).toContainText('EDU10OFF');
    await expect(page.getByRole('grid')).toContainText('Discount');
    await expect(page.getByRole('grid')).toContainText('10% Off EDU/ORG Attendees');
    await expect(page.getByRole('row', { name: 'EDU10OFF Discount 10% Off' }).getByRole('checkbox').first()).toBeChecked();
    await expect(page.getByRole('grid')).toContainText('10');
    await expect(page.getByRole('grid')).toContainText('Percent Off');
    await expect(page.getByRole('row', { name: 'EDU10OFF Discount 10% Off' }).getByRole('checkbox').nth(1)).toBeChecked();
    await expect(page.getByRole('grid')).toContainText('.edu,.org');
    await expect(page.getByRole('grid')).toContainText('GOV10OFF');
    await expect(page.getByRole('grid')).toContainText('10% Off GOV Attendees');
    await expect(page.getByRole('grid')).toContainText('.gov');
  });

  test('Should not auto apply promocode for email address if not enabled', async ({ page }) => {
    await page.goto(config.registrationLink);
    await page.locator('#email').click();
    await page.locator('#email').fill('test04@customreg.edu');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.locator('#first-name').click();
    await page.locator('#first-name').fill('Test');
    await page.locator('#last-name').click();
    await page.locator('#last-name').fill('EDU Attendee 04');
    await page.locator('#company-name').click();
    await page.locator('#company-name').fill('Custom Reg');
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
    await page.keyboard.type('+12145551312');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await expect(page.locator('#promo-code')).not.toHaveValue('EDU10OFF');
    await page.getByRole('row', { name: 'Full Conference $50.00' }).locator('span').click();
    await expect(page.locator('products-radio-grid')).toContainText('$50.00');
    await expect(page.locator('products-radio-grid')).not.toContainText('(- $5.00)');
    await expect(page.locator('products-radio-grid')).toContainText('$25.00');
    await expect(page.locator('products-radio-grid')).not.toContainText('(- $2.50)');
    await page.getByRole('row', { name: 'T-Shirt $' }).locator('span').click();
    await expect(page.locator('app-shopping-cart')).toContainText('Full Conference $50.00 T-Shirt $25.00 SubTotal for Test EDU Attendee 04 $75.00');
    await page.getByRole('button', { name: 'Checkout ' }).click();
    await page.getByRole('button', { name: ' Pay' }).click();
    await page.getByRole('button', { name: ' Confirm Billing Address' }).click();

    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').fill('4111 1111 1111 1111');
    await page.getByPlaceholder('MM ').click();
    await page.getByPlaceholder('MM ').fill('06');
    await page.getByPlaceholder(' YY').click();
    await page.getByPlaceholder(' YY').fill('27');
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').click();
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').fill('123');

    await page.getByRole('button', { name: 'Pay Now' }).click();
    await expect(page.locator('#confirmation-page')).toContainText('Thanks for Registering!');
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
    await page.getByRole('cell', { name: 'EDU Attendee 04' }).click();
    await expect(page.locator('registrant-details')).not.toContainText('EDU10OFF');
    await expect(page.locator('registrant-manage-products')).toContainText('Full Conference $50.00');
    await expect(page.locator('registrant-manage-products')).toContainText('T-Shirt $25.00');
    await expect(page.locator('registrant-manage-products')).toContainText('Grand Total: $75.00');
    await expect(page.locator('app-manage-payments')).toContainText('CC Purchase');
    await expect(page.locator('app-manage-payments')).toContainText('$75.00');
    await expect(page.locator('app-manage-payments')).toContainText('Total Paid: $75.00');
    await expect(page.locator('registrant-details')).toContainText('Paid In Full');
  });

  test('should enable auto apply on email address in registration form', async ({ page }) => {
    await menuHelper.openMenuItem('FormsSettings', page, config.eventSafeCssName, 'EventSettings');
    await menuHelper.buildOpen(page);
    await page.waitForTimeout(500);
    await page.getByText('*Email').click();
    await page.locator('label').filter({ hasText: 'auto Apply Promo Code Based On Email' }).locator('span').scrollIntoViewIfNeeded();
    await page.locator('label').filter({ hasText: 'auto Apply Promo Code Based On Email' }).locator('span').click();
    await menuHelper.buildSaveAndGoToManageForms(page);
  });

  test('Should discount Full Conference by 10% when .edu email address', async ({ page }) => {
    await page.goto(config.registrationLink);
    await page.locator('#email').click();
    await page.locator('#email').fill('test@customreg.edu');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.locator('#first-name').click();
    await page.locator('#first-name').fill('Test');
    await page.locator('#last-name').click();
    await page.locator('#last-name').fill('EDU Attendee');
    await page.locator('#company-name').click();
    await page.locator('#company-name').fill('Custom Reg');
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
    await page.keyboard.type('+12145551312');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await expect(page.locator('#promo-code')).toHaveValue('EDU10OFF');
    await page.getByRole('row', { name: 'Full Conference $50.00 (- $5.' }).locator('span').click();
    await expect(page.locator('products-radio-grid')).toContainText('$50.00');
    await expect(page.locator('products-radio-grid')).toContainText('(- $5.00)');
    await expect(page.locator('products-radio-grid')).toContainText('$25.00');
    await expect(page.locator('products-radio-grid')).toContainText('(- $2.50)');
    await page.getByRole('row', { name: 'T-Shirt $' }).locator('span').click();
    await expect(page.locator('app-shopping-cart')).toContainText('Full Conference $45.00 T-Shirt $25.00 SubTotal for Test EDU Attendee $70.00');
    await page.getByRole('button', { name: 'Checkout ' }).click();
    await page.getByRole('button', { name: ' Pay' }).click();
    await page.getByRole('button', { name: ' Confirm Billing Address' }).click();

    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').fill('4111 1111 1111 1111');
    await page.getByPlaceholder('MM ').click();
    await page.getByPlaceholder('MM ').fill('06');
    await page.getByPlaceholder(' YY').click();
    await page.getByPlaceholder(' YY').fill('27');
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').click();
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').fill('123');

    await page.getByRole('button', { name: 'Pay Now' }).click();
    await expect(page.locator('#confirmation-page')).toContainText('Thanks for Registering!');
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
    await page.getByRole('cell', { name: 'EDU Attendee', exact: true }).click();
    await expect(page.locator('registrant-details')).toContainText('EDU10OFF');
    await expect(page.locator('registrant-manage-products')).toContainText('Full Conference $45.00');
    await expect(page.locator('registrant-manage-products')).toContainText('T-Shirt $25.00');
    await expect(page.locator('registrant-manage-products')).toContainText('Grand Total: $70.00');
    await expect(page.locator('app-manage-payments')).toContainText('CC Purchase');
    await expect(page.locator('app-manage-payments')).toContainText('$70.00');
    await expect(page.locator('app-manage-payments')).toContainText('Total Paid: $70.00');
    await expect(page.locator('registrant-details')).toContainText('Paid In Full');
  });

  test('Should discount Full Conference by 10% when .org email address', async ({ page }) => {
    await page.goto(config.registrationLink);
    await page.locator('#email').click();
    await page.locator('#email').fill('test@customreg.org');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.locator('#first-name').click();
    await page.locator('#first-name').fill('Test');
    await page.locator('#last-name').click();
    await page.locator('#last-name').fill('ORG Attendee');
    await page.locator('#company-name').click();
    await page.locator('#company-name').fill('Custom Reg');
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
    await page.keyboard.type('+12145551312');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await expect(page.locator('#promo-code')).toHaveValue('EDU10OFF');
    await page.getByRole('row', { name: 'Full Conference $50.00 (- $5.' }).locator('span').click();
    await expect(page.locator('products-radio-grid')).toContainText('$50.00');
    await expect(page.locator('products-radio-grid')).toContainText('(- $5.00)');
    await expect(page.locator('products-radio-grid')).toContainText('$25.00');
    await expect(page.locator('products-radio-grid')).toContainText('(- $2.50)');
    await page.getByRole('row', { name: 'T-Shirt $' }).locator('span').click();
    await expect(page.locator('app-shopping-cart')).toContainText('Full Conference $45.00 T-Shirt $25.00 SubTotal for Test ORG Attendee $70.00');
    await page.getByRole('button', { name: 'Checkout ' }).click();
    await page.getByRole('button', { name: ' Pay' }).click();
    await page.getByRole('button', { name: ' Confirm Billing Address' }).click();

    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').fill('4111 1111 1111 1111');
    await page.getByPlaceholder('MM ').click();
    await page.getByPlaceholder('MM ').fill('06');
    await page.getByPlaceholder(' YY').click();
    await page.getByPlaceholder(' YY').fill('27');
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').click();
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').fill('123');

    await page.getByRole('button', { name: 'Pay Now' }).click();
    await expect(page.locator('#confirmation-page')).toContainText('Thanks for Registering!');
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
    await page.getByRole('cell', { name: 'ORG Attendee' }).click();
    await expect(page.locator('registrant-details')).toContainText('EDU10OFF');
    await expect(page.locator('registrant-manage-products')).toContainText('Full Conference $45.00');
    await expect(page.locator('registrant-manage-products')).toContainText('T-Shirt $25.00');
    await expect(page.locator('registrant-manage-products')).toContainText('Grand Total: $70.00');
    await expect(page.locator('app-manage-payments')).toContainText('CC Purchase');
    await expect(page.locator('app-manage-payments')).toContainText('$70.00');
    await expect(page.locator('app-manage-payments')).toContainText('Total Paid: $70.00');
    await expect(page.locator('registrant-details')).toContainText('Paid In Full');
  });

  test('Should discount Full Conference by 10% when .gov email address', async ({ page }) => {
    await page.goto(config.registrationLink);
    await page.locator('#email').click();
    await page.locator('#email').fill('test@customreg.gov');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.locator('#first-name').click();
    await page.locator('#first-name').fill('Test');
    await page.locator('#last-name').click();
    await page.locator('#last-name').fill('GOV Attendee');
    await page.locator('#company-name').click();
    await page.locator('#company-name').fill('Custom Reg');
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
    await page.keyboard.type('+12145551312');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await expect(page.locator('#promo-code')).toHaveValue('GOV10OFF');
    await page.getByRole('row', { name: 'Full Conference $50.00 (- $5.' }).locator('span').click();
    await expect(page.locator('products-radio-grid')).toContainText('$50.00');
    await expect(page.locator('products-radio-grid')).toContainText('(- $5.00)');
    await expect(page.locator('products-radio-grid')).toContainText('$25.00');
    await expect(page.locator('products-radio-grid')).toContainText('(- $2.50)');
    await page.getByRole('row', { name: 'T-Shirt $' }).locator('span').click();
    await expect(page.locator('app-shopping-cart')).toContainText('Full Conference $45.00 T-Shirt $25.00 SubTotal for Test GOV Attendee $70.00');
    await page.getByRole('button', { name: 'Checkout ' }).click();
    await page.getByRole('button', { name: ' Pay' }).click();
    await page.getByRole('button', { name: ' Confirm Billing Address' }).click();

    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').fill('4111 1111 1111 1111');
    await page.getByPlaceholder('MM ').click();
    await page.getByPlaceholder('MM ').fill('06');
    await page.getByPlaceholder(' YY').click();
    await page.getByPlaceholder(' YY').fill('27');
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').click();
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').fill('123');

    await page.getByRole('button', { name: 'Pay Now' }).click();
    await expect(page.locator('#confirmation-page')).toContainText('Thanks for Registering!');
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
    await page.getByRole('cell', { name: 'GOV Attendee' }).click();
    await expect(page.locator('registrant-details')).toContainText('GOV10OFF');
    await expect(page.locator('registrant-manage-products')).toContainText('Full Conference $45.00');
    await expect(page.locator('registrant-manage-products')).toContainText('T-Shirt $25.00');
    await expect(page.locator('registrant-manage-products')).toContainText('Grand Total: $70.00');
    await expect(page.locator('app-manage-payments')).toContainText('CC Purchase');
    await expect(page.locator('app-manage-payments')).toContainText('$70.00');
    await expect(page.locator('app-manage-payments')).toContainText('Total Paid: $70.00');
    await expect(page.locator('registrant-details')).toContainText('Paid In Full');
  });

  test('Should not discount Full Conference by 10% when .ed email address', async ({ page }) => {
    await page.goto(config.registrationLink);
    await page.locator('#email').click();
    await page.locator('#email').fill('test@customreg.ed');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.locator('#first-name').click();
    await page.locator('#first-name').fill('Test');
    await page.locator('#last-name').click();
    await page.locator('#last-name').fill('ED Attendee');
    await page.locator('#company-name').click();
    await page.locator('#company-name').fill('Custom Reg');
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
    await page.keyboard.type('+12145551312');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await expect(page.locator('#promo-code')).not.toHaveValue('EDU10OFF');
    await page.getByRole('row', { name: 'Full Conference $50.00' }).locator('span').click();
    await expect(page.locator('products-radio-grid')).toContainText('$50.00');
    await expect(page.locator('products-radio-grid')).not.toContainText('(- $5.00)');
    await expect(page.locator('products-radio-grid')).toContainText('$25.00');
    await expect(page.locator('products-radio-grid')).not.toContainText('(- $2.50)');
    await page.getByRole('row', { name: 'T-Shirt $' }).locator('span').click();
    await expect(page.locator('app-shopping-cart')).toContainText('Full Conference $50.00 T-Shirt $25.00 SubTotal for Test ED Attendee $75.00');
    await page.getByRole('button', { name: 'Checkout ' }).click();
    await page.getByRole('button', { name: ' Pay' }).click();
    await page.getByRole('button', { name: ' Confirm Billing Address' }).click();

    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').fill('4111 1111 1111 1111');
    await page.getByPlaceholder('MM ').click();
    await page.getByPlaceholder('MM ').fill('06');
    await page.getByPlaceholder(' YY').click();
    await page.getByPlaceholder(' YY').fill('27');
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').click();
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').fill('123');

    await page.getByRole('button', { name: 'Pay Now' }).click();
    await expect(page.locator('#confirmation-page')).toContainText('Thanks for Registering!');
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
    await page.getByRole('cell', { name: 'ED Attendee' }).click();
    await expect(page.locator('registrant-details')).not.toContainText('EDU10OFF');
    await expect(page.locator('registrant-manage-products')).toContainText('Full Conference $50.00');
    await expect(page.locator('registrant-manage-products')).toContainText('T-Shirt $25.00');
    await expect(page.locator('registrant-manage-products')).toContainText('Grand Total: $75.00');
    await expect(page.locator('app-manage-payments')).toContainText('CC Purchase');
    await expect(page.locator('app-manage-payments')).toContainText('$75.00');
    await expect(page.locator('app-manage-payments')).toContainText('Total Paid: $75.00');
    await expect(page.locator('registrant-details')).toContainText('Paid In Full');
  });

  test('Should not discount Full Conference by 10% when .com email address', async ({ page }) => {
    await page.goto(config.registrationLink);
    await page.locator('#email').click();
    await page.locator('#email').fill('test500@customreg.com');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.locator('#first-name').click();
    await page.locator('#first-name').fill('Test');
    await page.locator('#last-name').click();
    await page.locator('#last-name').fill('Attendee 500');
    await page.locator('#company-name').click();
    await page.locator('#company-name').fill('Custom Reg');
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
    await page.keyboard.type('+12145551312');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await expect(page.locator('#promo-code')).not.toHaveValue('EDU10OFF');
    await page.getByRole('row', { name: 'Full Conference $50.00' }).locator('span').click();
    await expect(page.locator('products-radio-grid')).toContainText('$50.00');
    await expect(page.locator('products-radio-grid')).not.toContainText('(- $5.00)');
    await expect(page.locator('products-radio-grid')).toContainText('$25.00');
    await expect(page.locator('products-radio-grid')).not.toContainText('(- $2.50)');
    await page.getByRole('row', { name: 'T-Shirt $' }).locator('span').click();
    await expect(page.locator('app-shopping-cart')).toContainText('Full Conference $50.00 T-Shirt $25.00 SubTotal for Test Attendee 500 $75.00');
    await page.getByRole('button', { name: 'Checkout ' }).click();
    await page.getByRole('button', { name: ' Pay' }).click();
    await page.getByRole('button', { name: ' Confirm Billing Address' }).click();

    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').fill('4111 1111 1111 1111');
    await page.getByPlaceholder('MM ').click();
    await page.getByPlaceholder('MM ').fill('06');
    await page.getByPlaceholder(' YY').click();
    await page.getByPlaceholder(' YY').fill('27');
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').click();
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').fill('123');

    await page.getByRole('button', { name: 'Pay Now' }).click();
    await expect(page.locator('#confirmation-page')).toContainText('Thanks for Registering!');
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
    await page.getByRole('cell', { name: 'Attendee 500' }).click();
    await expect(page.locator('registrant-details')).not.toContainText('EDU10OFF');
    await expect(page.locator('registrant-manage-products')).toContainText('Full Conference $50.00');
    await expect(page.locator('registrant-manage-products')).toContainText('T-Shirt $25.00');
    await expect(page.locator('registrant-manage-products')).toContainText('Grand Total: $75.00');
    await expect(page.locator('app-manage-payments')).toContainText('CC Purchase');
    await expect(page.locator('app-manage-payments')).toContainText('$75.00');
    await expect(page.locator('app-manage-payments')).toContainText('Total Paid: $75.00');
    await expect(page.locator('registrant-details')).toContainText('Paid In Full');
  });

  test('Should allow promocode override with different promo code', async ({ page }) => {
    await page.goto(config.registrationLink);
    await page.locator('#email').click();
    await page.locator('#email').fill('test01@customreg.edu');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.locator('#first-name').click();
    await page.locator('#first-name').fill('Test');
    await page.locator('#last-name').click();
    await page.locator('#last-name').fill('EDU Attendee 01');
    await page.locator('#company-name').click();
    await page.locator('#company-name').fill('Custom Reg');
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
    await page.keyboard.type('+12145551312');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await expect(page.locator('#promo-code')).toHaveValue('EDU10OFF');
    await page.locator('#promo-code').click();
    await page.locator('#promo-code').fill('CHRIS10OFF');
    await page.getByRole('row', { name: 'Full Conference $50.00 (- $10.' }).locator('span').click();
    await expect(page.locator('products-radio-grid')).toContainText('$50.00');
    await expect(page.locator('products-radio-grid')).toContainText('(- $10.00)');
    await expect(page.locator('products-radio-grid')).toContainText('$25.00');
    await expect(page.locator('products-radio-grid')).toContainText('(- $10.00)');
    await page.getByRole('row', { name: 'T-Shirt $' }).locator('span').click();
    await expect(page.locator('app-shopping-cart')).toContainText('Full Conference $40.00 T-Shirt $25.00 SubTotal for Test EDU Attendee 01 $65.00');
    await page.getByRole('button', { name: 'Checkout ' }).click();
    await page.getByRole('button', { name: ' Pay' }).click();
    await page.getByRole('button', { name: ' Confirm Billing Address' }).click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').fill('4111 1111 1111 1111');
    await page.getByPlaceholder('MM ').click();
    await page.getByPlaceholder('MM ').fill('06');
    await page.getByPlaceholder(' YY').click();
    await page.getByPlaceholder(' YY').fill('27');
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').click();
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').fill('123');
    await page.getByRole('button', { name: 'Pay Now' }).click();
    await expect(page.locator('#confirmation-page')).toContainText('Thanks for Registering!');
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
    await page.getByRole('cell', { name: 'EDU Attendee 01' }).click();
    await expect(page.locator('registrant-details')).toContainText('CHRIS10OFF');
    await expect(page.locator('registrant-manage-products')).toContainText('Full Conference $40.00');
    await expect(page.locator('registrant-manage-products')).toContainText('T-Shirt $25.00');
    await expect(page.locator('registrant-manage-products')).toContainText('Grand Total: $65.00');
    await expect(page.locator('app-manage-payments')).toContainText('CC Purchase');
    await expect(page.locator('app-manage-payments')).toContainText('$65.00');
    await expect(page.locator('app-manage-payments')).toContainText('Total Paid: $65.00');
    await expect(page.locator('registrant-details')).toContainText('Paid In Full');
  });

  test('Should revert to edu promocode if promo code is cleared', async ({ page }) => {
    await page.goto(config.registrationLink);
    await page.locator('#email').click();
    await page.locator('#email').fill('test02@customreg.edu');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.locator('#first-name').click();
    await page.locator('#first-name').fill('Test');
    await page.locator('#last-name').click();
    await page.locator('#last-name').fill('EDU Attendee 02');
    await page.locator('#company-name').click();
    await page.locator('#company-name').fill('Custom Reg');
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
    await page.keyboard.type('+12145551312');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await expect(page.locator('#promo-code')).toHaveValue('EDU10OFF');
    await page.locator('#promo-code').click();
    await page.locator('#promo-code').fill('CHRIS10OFF');
    await expect(page.locator('products-radio-grid')).toContainText('(- $10.00)');
    await page.locator('#promo-code').click();
    await page.locator('#promo-code').clear();
    await page.waitForTimeout(1000);
    await expect(page.locator('#promo-code')).toHaveValue('EDU10OFF');
    await page.getByRole('row', { name: 'Full Conference $50.00 (- $5.' }).locator('span').click();
    await expect(page.locator('products-radio-grid')).toContainText('$50.00');
    await expect(page.locator('products-radio-grid')).toContainText('(- $5.00)');
    await expect(page.locator('products-radio-grid')).toContainText('$25.00');
    await expect(page.locator('products-radio-grid')).toContainText('(- $2.50)');
    await page.getByRole('row', { name: 'T-Shirt $' }).locator('span').click();
    await expect(page.locator('app-shopping-cart')).toContainText('Full Conference $45.00 T-Shirt $25.00 SubTotal for Test EDU Attendee 02 $70.00');
    await page.getByRole('button', { name: 'Checkout ' }).click();
    await page.getByRole('button', { name: ' Pay' }).click();
    await page.getByRole('button', { name: ' Confirm Billing Address' }).click();

    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').fill('4111 1111 1111 1111');
    await page.getByPlaceholder('MM ').click();
    await page.getByPlaceholder('MM ').fill('06');
    await page.getByPlaceholder(' YY').click();
    await page.getByPlaceholder(' YY').fill('27');
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').click();
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').fill('123');

    await page.getByRole('button', { name: 'Pay Now' }).click();
    await expect(page.locator('#confirmation-page')).toContainText('Thanks for Registering!');
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
    await page.getByRole('cell', { name: 'EDU Attendee 02' }).click();
    await expect(page.locator('registrant-details')).toContainText('EDU10OFF');
    await expect(page.locator('registrant-manage-products')).toContainText('Full Conference $45.00');
    await expect(page.locator('registrant-manage-products')).toContainText('T-Shirt $25.00');
    await expect(page.locator('registrant-manage-products')).toContainText('Grand Total: $70.00');
    await expect(page.locator('app-manage-payments')).toContainText('CC Purchase');
    await expect(page.locator('app-manage-payments')).toContainText('$70.00');
    await expect(page.locator('app-manage-payments')).toContainText('Total Paid: $70.00');
    await expect(page.locator('registrant-details')).toContainText('Paid In Full');
  });
});
