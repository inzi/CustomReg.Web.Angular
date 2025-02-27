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
let menuItem = 'PromoCodesSettings';

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
  await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
  //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
});

test.describe('Event Settings Promo Codes', { tag: ['@regression', '@service-fees-and-taxes', '@fees-only', '@taxes-only'] }, () => {
  test('should add 10% off promo code for attendees', async ({ page }) => {
    await page.getByRole('button', { name: ' Add or Edit Code' }).click();
    await page.waitForTimeout(500);
    await page.locator('input[name="code"]').click();
    await page.locator('input[name="code"]').fill('JIM10OFF');
    await page.waitForTimeout(500);
    await page.locator('input[name="type"]').click();
    await page.locator('input[name="type"]').fill('Discount');
    await page.waitForTimeout(500);
    await page.locator('input[name="description"]').click();
    await page.locator('input[name="description"]').fill('10% Off Attendees');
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
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Promo Code' }).click();
  });

  test('should add $10 off promo code for attendees', async ({ page }) => {
    await page.getByRole('button', { name: ' Add or Edit Code' }).click();
    await page.waitForTimeout(500);
    await page.locator('input[name="code"]').click();
    await page.locator('input[name="code"]').fill('CHRIS10OFF');
    await page.waitForTimeout(500);
    await page.locator('input[name="type"]').click();
    await page.locator('input[name="type"]').fill('Discount');
    await page.waitForTimeout(500);
    await page.locator('input[name="description"]').click();
    await page.locator('input[name="description"]').fill('$10 Off Attendees');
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
    await page.getByRole('button', { name: ' Add Package Discount' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('combobox').nth(2).selectOption('One Day');
    await page.waitForTimeout(500);
    await page.getByRole('spinbutton').nth(2).click();
    await page.getByRole('spinbutton').nth(2).fill('10');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Promo Code' }).click();
  });

  test('should add promo code for exhibitors', async ({ page }) => {
    await page.getByRole('button', { name: ' Add or Edit Code' }).click();
    await page.waitForTimeout(500);
    await page.locator('input[name="code"]').click();
    await page.locator('input[name="code"]').fill('JIM20OFF');
    await page.waitForTimeout(500);
    await page.locator('input[name="type"]').click();
    await page.locator('input[name="type"]').fill('Discount');
    await page.waitForTimeout(500);
    await page.locator('input[name="description"]').click();
    await page.locator('input[name="description"]').fill('20% Off Exhibitors');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Package Discount' }).click();
    await page.waitForTimeout(500);
    await page
      .locator('div')
      .filter({ hasText: /^-- Choose a Package --ExhibitorFull ConferenceOne Day$/ })
      .getByRole('combobox')
      .selectOption('Exhibitor');
    await page.waitForTimeout(500);
    await page.getByRole('spinbutton').nth(1).click();
    await page.getByRole('spinbutton').nth(1).fill('20');
    await page.waitForTimeout(500);
    await page
      .locator('div')
      .filter({ hasText: /^Dollars OffPercentage OffFixed Cost$/ })
      .getByRole('combobox')
      .selectOption('1');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Promo Code' }).click();
  });

  test('should assert promo codes were saved', async ({ page }) => {
    await page.waitForTimeout(1000);
    await expect(page.getByRole('grid')).toContainText('JIM10OFF');
    await expect(page.getByRole('grid')).toContainText('Discount');
    await expect(page.getByRole('grid')).toContainText('10% Off Attendees');
    await expect(page.getByRole('row', { name: 'JIM10OFF Discount 10% Off' }).getByRole('checkbox').first()).toBeChecked();
    await expect(page.getByRole('grid')).toContainText('10');
    await expect(page.getByRole('grid')).toContainText('Percent Off');
    await expect(page.getByRole('grid')).toContainText('CHRIS10OFF');
    await expect(page.getByRole('grid')).toContainText('Discount');
    await expect(page.getByRole('grid')).toContainText('$10 Off Attendees');
    await expect(page.getByRole('row', { name: 'CHRIS10OFF Discount $10 Off' }).getByRole('checkbox').first()).toBeChecked();
    await expect(page.getByRole('grid')).toContainText('10');
    await expect(page.getByRole('grid')).toContainText('Amount Off');
    await expect(page.getByRole('grid')).toContainText('JIM20OFF');
    await expect(page.getByRole('grid')).toContainText('Discount');
    await expect(page.getByRole('grid')).toContainText('20% Off Exhibitors');
    await expect(page.getByRole('row', { name: 'JIM20OFF Discount 20% Off' }).getByRole('checkbox').first()).toBeChecked();
    await expect(page.getByRole('grid')).toContainText('20');
    await expect(page.getByRole('grid')).toContainText('Percent Off');
  });
});
