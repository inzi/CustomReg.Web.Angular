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

// this disables authentication for this test file only
test.use({ storageState: { cookies: [], origins: [] } });

let config: TestConfig = new TestConfig();
let regex = new RegExp(config.eventName, 'g');
let menuItem = 'Attendees';

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);
});

test.describe('Attendee Registration', { tag: '@regression' }, () => {
  test('Should disable package if inventory is not availabe', async ({ page }) => {
    await page.goto(config.registrationLink);
    await page.locator('#email').click();
    await page.locator('#email').fill('test250@customreg.com');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.locator('#first-name').click();
    await page.locator('#first-name').fill('Test');
    await page.locator('#last-name').click();
    await page.locator('#last-name').fill('Attendee 214');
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
    await expect(page.getByTestId('swal2-title')).toContainText('Full Conference has sold out! Please go back and select another item.');
  });
});
