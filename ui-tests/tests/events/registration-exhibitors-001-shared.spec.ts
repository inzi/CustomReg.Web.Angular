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
// let menuItem = 'GeneralSettings';
let menuItem = 'Exhibitors';

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);
  //console.log(config);

  regex = new RegExp(config.eventName, 'g');

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
  await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
});

test.describe('Exhibitor Registration', { tag: ['@regression', '@service-fees-and-taxes', '@fees-only', '@taxes-only'] }, () => {
  test('Should add an exhibitor', async ({ page }) => {
    await page.waitForTimeout(300);
    await page.waitForSelector('button.pw-exhibitors-add');
    await page.locator('.pw-exhibitors-add').click();
    await page.waitForTimeout(500);
    await page.locator('input[name="companyName"]').click();
    await page.locator('input[name="companyName"]').fill('Epic Widgets, Inc.');
    await page.waitForTimeout(500);
    await page.locator('input[name="companyName"]').press('Tab');
    await page.locator('input[name="boothNumber"]').fill('101');
    await page.waitForTimeout(500);
    await page.locator('input[name="boothNumber"]').press('Tab');
    await page.locator('input[name="emailAddress"]').fill('widgets@customreg.com');
    await page.waitForTimeout(500);
    await page.locator('input[name="emailAddress"]').press('Tab');
    await page.getByRole('combobox', { name: 'United States: +' }).press('Tab');
    await page.waitForTimeout(500);
    await page.getByPlaceholder('(201) 555-0123').fill('+12145551212');
    await page.waitForTimeout(500);
    await page.locator('app-address-input').getByRole('textbox').first().click();
    await page.locator('app-address-input').getByRole('textbox').first().fill('505 Albuquerque St');
    await page.waitForTimeout(500);
    await page.locator('app-address-input').getByRole('textbox').first().press('Tab');
    await page.locator('app-address-input').getByRole('textbox').nth(1).press('Tab');
    await page.locator('app-address-input').getByRole('textbox').nth(2).fill('Dallas');
    await page.waitForTimeout(500);
    await page.locator('app-address-input').getByRole('textbox').nth(2).press('Tab');
    await page.getByRole('combobox').nth(1).selectOption('Texas');
    await page.waitForTimeout(500);
    await page.locator('app-address-input').getByRole('textbox').nth(3).click();
    await page.locator('app-address-input').getByRole('textbox').nth(3).fill('76210');
    await page.waitForTimeout(500);
    await page.locator('app-address-input').getByRole('textbox').nth(3).press('Tab');
    await page.getByRole('link', { name: ' Allotments' }).click();
    await page.waitForTimeout(500);
    await page.locator('label').filter({ hasText: 'Disable' }).locator('span').click();
    await page.waitForTimeout(500);
    await page.getByRole('cell', { name: 'Exhibitor' }).getByRole('textbox').click();
    await page.getByRole('cell', { name: 'Exhibitor' }).getByRole('textbox').press('Shift+Home');
    await page.getByRole('cell', { name: 'Exhibitor' }).getByRole('textbox').fill('Exhibitor');
    await page.waitForTimeout(500);
    await page.getByRole('spinbutton').first().click();
    await page.getByRole('spinbutton').first().fill('1');
    await page.waitForTimeout(500);
    await page.getByPlaceholder('∞').click();
    await page.getByPlaceholder('∞').fill('10');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Save' }).click();
    await page.waitForTimeout(500);
    await expect(page.getByRole('table')).toContainText('Epic Widgets, Inc.');
    await expect(page.getByRole('table')).toContainText('101');
  });
});
