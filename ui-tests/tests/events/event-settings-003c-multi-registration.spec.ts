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
let menuItem = 'GeneralSettings';

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
  await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
  //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
});

test.describe('Event Settings Multi-Registration', { tag: '@create-master' }, () => {
  test('Should set multi-registration discounts', async ({ page }) => {
    await page.locator('label').filter({ hasText: 'Multi Reg Enabled' }).locator('span').click();
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-discount-number').click();
    await page.locator('.pw-multi-reg-discount-number').fill('10');
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-discount-0').first().click();
    await page.locator('.pw-multi-reg-discount-0').first().fill('10');
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-discount-1').click();
    await page.locator('.pw-multi-reg-discount-1').fill('10');
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-discount-2').click();
    await page.locator('.pw-multi-reg-discount-2').fill('10');
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-discount-3').first().click();
    await page.locator('.pw-multi-reg-discount-3').first().fill('10');
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-discount-4').click();
    await page.locator('.pw-multi-reg-discount-4').fill('15');
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-discount-5').click();
    await page.locator('.pw-multi-reg-discount-5').fill('15');
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-discount-6').first().click();
    await page.locator('.pw-multi-reg-discount-6').first().fill('15');
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-discount-7').click();
    await page.locator('.pw-multi-reg-discount-7').fill('15');
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-discount-8').click();
    await page.locator('.pw-multi-reg-discount-8').fill('15');
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-save').click();
    await page.waitForTimeout(1000);

    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).waitFor();
    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
    await page.waitForTimeout(1000);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
    //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
    await page.waitForTimeout(1000);
    await expect(page.locator('label').filter({ hasText: 'Multi Reg Enabled' }).locator('span')).toBeChecked();
    await expect(page.locator('.pw-multi-reg-discount-number')).toHaveValue('10');
    await expect(page.locator('.pw-multi-reg-discount-0')).toHaveValue('10');
    await expect(page.locator('.pw-multi-reg-discount-1')).toHaveValue('10');
    await expect(page.locator('.pw-multi-reg-discount-2')).toHaveValue('10');
    await expect(page.locator('.pw-multi-reg-discount-3')).toHaveValue('10');
    await expect(page.locator('.pw-multi-reg-discount-4')).toHaveValue('15');
    await expect(page.locator('.pw-multi-reg-discount-5')).toHaveValue('15');
    await expect(page.locator('.pw-multi-reg-discount-6')).toHaveValue('15');
    await expect(page.locator('.pw-multi-reg-discount-7')).toHaveValue('15');
    await expect(page.locator('.pw-multi-reg-discount-8')).toHaveValue('15');
  });
});
