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
let menuItem = 'InventorySettings';

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
  await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
  //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
});

test('should set inventory for packages', { tag: ['@regression', '@service-fees-and-taxes', '@fees-only', '@taxes-only'] }, async ({ page }) => {
  await page.getByRole('button', { name: ' Edit' }).first().click();
  await page.waitForTimeout(500);
  await page.getByRole('row', { name: 'Exhibitor  Share Max' }).locator('label span').click();
  await page.waitForTimeout(500);
  await page.getByRole('spinbutton').click();
  await page.getByRole('spinbutton').fill('200');
  await page.waitForTimeout(500);
  await page.locator('label').filter({ hasText: 'Hide' }).locator('span').click();
  await page.waitForTimeout(500);
  await page.getByRole('row', { name: 'Full Conference  Share Max' }).locator('label span').click();
  await page.waitForTimeout(500);
  await page.getByRole('row', { name: 'Full Conference  Share Max' }).getByRole('spinbutton').click();
  await page.getByRole('row', { name: 'Full Conference  Share Max' }).getByRole('spinbutton').fill('200');
  await page.waitForTimeout(500);
  await page.locator('tr:nth-child(2) > td:nth-child(3) > .row > div:nth-child(2) > div > .kt-radio-list > label > span').first().click();
  await page.waitForTimeout(500);
  await page.getByRole('row', { name: 'One Day  Share Max' }).locator('label span').click();
  await page.waitForTimeout(500);
  await page.getByRole('row', { name: 'One Day  Share Max' }).getByRole('spinbutton').click();
  await page.getByRole('row', { name: 'One Day  Share Max' }).getByRole('spinbutton').fill('200');
  await page.waitForTimeout(500);
  await page.locator('tr:nth-child(3) > td:nth-child(3) > .row > div:nth-child(2) > div > .kt-radio-list > label > span').first().click();
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: ' Save' }).click();
  await page.waitForTimeout(500);
  await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
  await page.waitForTimeout(500);
  await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
  //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
  await page.waitForTimeout(500);
  await expect(page.locator('app-inventory')).toContainText('200');
  await expect(page.locator('app-inventory')).toContainText('200');
  await expect(page.locator('app-inventory')).toContainText('200');
});

test('should set inventory for selections', { tag: ['@regression', '@service-fees-and-taxes', '@fees-only', '@taxes-only'] }, async ({ page }) => {
  await page.getByRole('button', { name: ' Edit' }).nth(1).click();
  await page.waitForTimeout(500);
  await page.getByRole('row', { name: 'Keynote  Share Max' }).locator('label span').click();
  await page.waitForTimeout(500);
  await page.getByRole('spinbutton').click();
  await page.getByRole('spinbutton').fill('200');
  await page.waitForTimeout(500);
  await page.locator('label').filter({ hasText: 'Hide' }).locator('span').click();
  await page.waitForTimeout(500);
  await page.getByRole('row', { name: 'Lunch  Share Max' }).locator('label span').click();
  await page.waitForTimeout(500);
  await page.getByRole('row', { name: 'Lunch  Share Max' }).getByRole('spinbutton').click();
  await page.getByRole('row', { name: 'Lunch  Share Max' }).getByRole('spinbutton').fill('200');
  await page.waitForTimeout(500);
  await page.locator('tr:nth-child(2) > td:nth-child(3) > .row > div:nth-child(2) > div > .kt-radio-list > label > span').first().click();
  await page.waitForTimeout(500);
  await page.getByRole('row', { name: 'T-Shirt  Share Max' }).locator('label span').click();
  await page.waitForTimeout(500);
  await page.getByRole('row', { name: 'T-Shirt  Share Max' }).getByRole('spinbutton').click();
  await page.getByRole('row', { name: 'T-Shirt  Share Max' }).getByRole('spinbutton').fill('200');
  await page.waitForTimeout(500);
  await page.locator('tr:nth-child(3) > td:nth-child(3) > .row > div:nth-child(2) > div > .kt-radio-list > label > span').first().click();
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: ' Save' }).click();
  await page.waitForTimeout(500);
  await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
  await page.waitForTimeout(500);
  await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
  //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
  await page.waitForTimeout(500);
  await expect(page.locator('app-inventory')).toContainText('200');
  await expect(page.locator('app-inventory')).toContainText('200');
  await expect(page.locator('app-inventory')).toContainText('200');
});
