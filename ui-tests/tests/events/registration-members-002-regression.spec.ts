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

test.describe('Member Registration', { tag: '@regression' }, () => {
  test('should validate phone number without touching field', async ({ page }) => {
    let memberUrl = config.memberRegistrationLink + '3470';
    await page.goto(memberUrl);
    await expect(page.locator('#email')).toHaveValue('testuser035@customreg.com');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await expect(page.locator('#first-name')).toHaveValue('Merritt');
    await expect(page.locator('#last-name')).toHaveValue('Blackburn');
    await expect(page.locator('#company-name')).toHaveValue('Custom Registration, Inc.');
    await page.locator('#title').click();
    await page.locator('#title').fill('DEV');
    await page.locator('app-address-input').getByRole('textbox').first().click();
    await page.locator('app-address-input').getByRole('textbox').first().fill('1270 Luctus Ave');
    await page.waitForTimeout(500);
    await page.locator('app-address-input').getByRole('textbox').nth(2).click();
    await page.locator('app-address-input').getByRole('textbox').nth(2).fill('Overland Park');
    await page.waitForTimeout(500);
    await page.locator('app-address-input').getByRole('textbox').nth(3).click();
    await page.locator('app-address-input').getByRole('textbox').nth(3).fill('50116');
    await page.waitForTimeout(500);
    await page.locator('app-address-input').getByRole('textbox').nth(3).press('Tab');
    await page.locator('demographics-dropdown').getByRole('combobox').selectOption('Wheat');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Previous Step' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Previous Step' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.waitForTimeout(500);
    await page.getByTestId('step-3').getByText('Full Conference').click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Checkout ' }).click();
    await page.waitForTimeout(500);
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Pay' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Confirm Billing Address' }).click();
    await page.waitForTimeout(500);
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').fill('4111 1111 1111 1111');
    await page.waitForTimeout(500);
    await page.getByPlaceholder('MM ').click();
    await page.getByPlaceholder('MM ').fill('07');
    await page.waitForTimeout(500);
    await page.getByPlaceholder(' YY').click();
    await page.getByPlaceholder(' YY').fill('27');
    await page.waitForTimeout(500);
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').click();
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').fill('123');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Pay Now' }).click();
    await page.waitForTimeout(500);
    await expect(page.getByTestId('confirmation-page')).toContainText('Thanks for Registering!');
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
    await expect(page.getByRole('table')).toContainText('Merritt');
    await expect(page.getByRole('table')).toContainText('Blackburn');
    await expect(page.getByRole('table')).toContainText('Custom Registration, Inc.');
    await expect(page.getByRole('table')).toContainText('Full Conference');
  });
});
