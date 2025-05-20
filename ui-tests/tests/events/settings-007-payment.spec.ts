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
let menuItem = 'PaymentSettings';

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
  await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
  //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
});

test.describe('Event Settings Payment', { tag: '@regression' }, () => {
  test('payment currency type setting saving', async ({ page }) => {
    // ARRANGE - Check current currency is USD and Go to Payment page
    await page.getByRole('link', { name: ' Attendees' }).click();
    await page.getByRole('cell', { name: 'EDU Attendee 02' }).click();
    await expect(page.locator('registrant-manage-products')).toContainText('$25.00');
    await expect(page.locator('registrant-manage-products')).toContainText('$45.00');
    await expect(page.locator('registrant-manage-products')).toContainText('Grand Total: $70.00');
    await page.getByRole('link', { name: ' Event Settings ' }).click();
    await page.getByRole('link', { name: ' Payment' }).click();

    // ACT - Select different currency type
    await page.getByRole('combobox').selectOption('JPY');
    await expect(page.getByRole('strong')).toContainText('¥199');

    // ASSERT - Check currency type is JPY and revert back to USD when finished
    await page.getByRole('link', { name: ' Attendees' }).click();
    await page.getByRole('cell', { name: 'EDU Attendee 02' }).click();
    await expect(page.locator('registrant-manage-products')).toContainText('¥25');
    await expect(page.locator('registrant-manage-products')).toContainText('¥45');
    await expect(page.locator('registrant-manage-products')).toContainText('Grand Total: ¥70');
    await page.getByRole('link', { name: ' Event Settings ' }).click();
    await page.getByRole('link', { name: ' Payment' }).click();
    await page.getByRole('combobox').selectOption('USD');
  });
});
