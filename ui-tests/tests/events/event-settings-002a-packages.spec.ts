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
let menuItem = 'ProductsSettings';

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
  await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
  //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
  await page.waitForTimeout(500);
});

test.describe('Event Settings Packages', () => {
  test('should add a new exhibitor package', { tag: '@create-master' }, async ({ page }) => {
    await page.locator('.pw-btn-addpackage').click();
    await page.locator('.pw-package-name-').click();
    await page.locator('.pw-package-name-').fill('Exhibitor');
    await page.waitForTimeout(500);
    await page.locator('.pw-package-type-Exhibitor').click();
    await page.locator('.pw-package-type-Exhibitor').fill('Exhibitor');
    await page.waitForTimeout(500);
    await page.locator('.pw-package-basePrice-Exhibitor').click();
    await page.locator('.pw-package-basePrice-Exhibitor').fill('50');
    await page.waitForTimeout(500);
    await page.locator('.pw-products-toggle-advanced-settings').click();
    await page.waitForTimeout(500);
    await page.locator('.pw-package-zeropricedisplaytext-Exhibitor').click();
    await page.locator('.pw-package-zeropricedisplaytext-Exhibitor').fill('Free');
    await page.waitForTimeout(500);
    await page.locator('.pw-products-toggle-advanced-settings').click();
    await page.waitForTimeout(500);
    // await page.locator('.kt-subheader__title').click();
    await page.locator('.pw-packages-save').click();
    await page.waitForTimeout(1000);
    //await page.waitForSelector('.pw-notify-ok');

    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
    await page.waitForTimeout(500);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
    //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
    await page.waitForTimeout(500);
    await expect(page.locator('.pw-package-name-Exhibitor')).toHaveValue('Exhibitor');
    await expect(page.locator('.pw-package-type-Exhibitor')).toHaveValue('Exhibitor');
    await expect(page.locator('.pw-package-basePrice-Exhibitor')).toHaveValue('50');
    await page.locator('.pw-products-toggle-advanced-settings').click();
    await page.waitForTimeout(500);
    await expect(page.locator('.pw-package-zeropricedisplaytext-Exhibitor')).toHaveValue('Free');
    await page.locator('.pw-products-toggle-advanced-settings').click();
  });

  test('should change package prices', { tag: '@create-master' }, async ({ page }) => {
    await page.getByRole('spinbutton').first().click();
    await page.getByRole('spinbutton').first().press('Shift+Home');
    await page.getByRole('spinbutton').first().fill('50');
    await page.getByRole('spinbutton').nth(1).click();
    await page.getByRole('spinbutton').nth(1).press('Shift+Home');
    await page.getByRole('spinbutton').nth(1).fill('25');
    await page.getByRole('spinbutton').nth(2).click();
    // await page.locator('.kt-subheader__title').click();
    await page.locator('.pw-packages-save').click();
    // await page.waitForSelector('.pw-notify-ok');
    await page.waitForTimeout(1000);
    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
    await page.waitForTimeout(500);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
    //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
    await page.waitForTimeout(500);
    await expect(page.locator('table').filter({ hasText: 'Package Name Attendee Type' }).getByRole('spinbutton').first()).toHaveValue('50');
    await expect(page.locator('table').filter({ hasText: 'Package Name Attendee Type' }).getByRole('spinbutton').nth(1)).toHaveValue('25');
    await expect(page.locator('table').filter({ hasText: 'Package Name Attendee Type' }).getByRole('spinbutton').nth(2)).toHaveValue('50');
  });

  test('should delete a package', { tag: '@create-master' }, async ({ page }) => {
    await page.locator('.pw-btn-addpackage').click();
    await page.locator('.pw-package-name-').click();
    await page.locator('.pw-package-name-').fill('To Be Deleted');
    await page.waitForTimeout(500);
    await page.locator('.pw-package-type-To-Be-Deleted').click();
    await page.locator('.pw-package-type-To-Be-Deleted').fill('Attendee');
    await page.waitForTimeout(500);
    await page.locator('.pw-package-basePrice-To-Be-Deleted').click();
    await page.locator('.pw-package-basePrice-To-Be-Deleted').fill('50');
    // await page.locator('.kt-subheader__title').click();
    await page.locator('.pw-packages-save').click();
    // await page.waitForSelector('.pw-notify-ok');

    await page.waitForTimeout(1000);
    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
    await page.waitForTimeout(500);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
    //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
    await page.waitForTimeout(500);
    await page.locator('.pw-products-table-packages tr:nth-child(4) > td > button:nth-child(3)').click();
    await page.getByRole('button', { name: 'Yes' }).click();
    await page.locator('.kt-subheader__title').click();
    await page.locator('.pw-packages-save').click();
    // await page.waitForSelector('.pw-notify-ok');
    await page.waitForTimeout(1000);
    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
    await page.waitForTimeout(500);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
    //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
    await page.waitForTimeout(500);
    await expect(page.locator('.pw-products-table-packages tr:nth-child(4) > td:nth-child(2) > .form > .form-control')).not.toBeVisible();
  });
});
