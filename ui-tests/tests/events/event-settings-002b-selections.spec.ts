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

let selection = {
  name: 'T-Shirt'.replace(/[^a-zA-Z0-9]/g, '-'),
  price: '25',
};

let config: TestConfig = new TestConfig();
let menuItem = 'ProductsSettings';

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
  await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
  //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
});

test.describe('Event Settings Selections', () => {
  test('should add a new selection', { tag: '@create-master' }, async ({ page }) => {
    await page.waitForSelector('.pw-btn-addselection');
    await page.locator('.pw-btn-addselection').click();
    await page.locator('.pw-selection-name-').click();
    await page.locator('.pw-selection-name-').fill(selection.name);
    await page.waitForTimeout(500);

    await page.locator('.pw-selection-basePrice-' + selection.name).click();
    await page.locator('.pw-selection-basePrice-' + selection.name).fill(selection.price);
    await page.waitForTimeout(500);
    await page.locator('.pw-products-toggle-advanced-settings').click();
    await page.waitForTimeout(500);
    await page.locator('.pw-selection-zeropricedisplaytext-' + selection.name).click();
    await page.locator('.pw-selection-zeropricedisplaytext-' + selection.name).fill('Free');
    await page.waitForTimeout(500);
    await page.locator('.pw-products-toggle-advanced-settings').click();
    await page.waitForTimeout(500);
    //await page.locator('.kt-subheader__title').click();
    await page.locator('.pw-selections-save').click();
    await page.waitForTimeout(1000);
    // await page.waitForSelector('.pw-notify-ok');
    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
    await page.waitForTimeout(500);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
    //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
    await page.waitForTimeout(500);
    await expect(await page.locator('.pw-selection-name-' + selection.name)).toHaveValue('T-Shirt');
    await expect(await page.locator('.pw-selection-basePrice-' + selection.name)).toHaveValue('25');
  });

  test('should change selection prices', { tag: '@create-master' }, async ({ page }) => {
    await page.waitForSelector('.pw-btn-addselection');
    await page.waitForTimeout(500);
    await page.getByPlaceholder('Price').first().click();
    await page.waitForTimeout(500);
    await page.getByPlaceholder('Price').first().fill('10');
    await page.getByPlaceholder('Price').nth(1).click();
    await page.waitForTimeout(500);
    await page.getByPlaceholder('Price').nth(1).fill('15');
    await page.waitForTimeout(500);
    //await page.locator('.kt-subheader__title').click();
    await page.locator('.pw-selections-save').click();
    //await page.waitForSelector('.pw-notify-ok');

    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
    await page.waitForTimeout(500);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
    //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
    await expect(page.getByPlaceholder('Price').first()).toHaveValue('10');
    await expect(page.getByPlaceholder('Price').nth(1)).toHaveValue('15');
    await expect(page.getByPlaceholder('Price').nth(2)).toHaveValue('25');
  });

  test('should delete a selection', { tag: '@create-master' }, async ({ page }) => {
    // await page.waitForSelector('.pw-btn-addselection');

    await page.getByRole('button', { name: ' Add Selection' }).click();
    await page.getByRole('row', { name: '   Required Required' }).getByRole('textbox').click();
    await page.getByRole('row', { name: '   Required Required' }).getByRole('textbox').fill('To Be Deleted');
    await page.getByRole('cell', { name: 'Required' }).getByPlaceholder('Price').click();
    await page.getByRole('cell', { name: 'Required' }).getByPlaceholder('Price').fill('20');

    //await page.locator('.kt-subheader__title').click();
    await menuHelper.saveAndWaitForSuccess(page, '.pw-selections-save');

    await page.waitForTimeout(1000);
    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
    await page.waitForTimeout(500);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');

    await page.locator('.pw-products-table-selections tr:nth-child(4) > td > button:nth-child(3)').click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Yes' }).click();
    await page.waitForTimeout(500);
    //await page.locator('.kt-subheader__title').click();
    await menuHelper.saveAndWaitForSuccess(page, '.pw-selections-save');
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
    //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
    await page.waitForTimeout(500);
    await expect(page.locator('.pw-products-table-selections tr:nth-child(4) > td:nth-child(2) > .form > .form-control')).not.toBeVisible();
  });
});
