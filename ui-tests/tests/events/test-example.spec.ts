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

test('should search for client', { tag: ['@regression'] }, async ({ page }) => {
  //Arrange
  await page.goto('http://localhost:4200/');
  await page.goto('http://localhost:4200/account/login');
  await page.getByPlaceholder('User name or email *').click();
  await page.getByPlaceholder('User name or email *').fill('jim');
  await page.getByPlaceholder('User name or email *').press('Tab');
  await page.getByPlaceholder('Password *').fill('123qwe');
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.goto('http://localhost:4200/');
  await page.goto('http://localhost:4200/app/admin/hostDashboard');
  await page.getByRole('link', { name: ' Clients' }).click();
  // act
  await page.getByTestId('TenantNameOrTenancyCode').click();
  await page.getByTestId('TenantNameOrTenancyCode').fill('giant');
  await page.getByRole('button', { name: 'Search' }).click();
  // assert
  await expect(page.getByRole('table')).toContainText('Client code name Giant');
  await expect(page.getByRole('table')).toContainText('Name The Giant Show');
});
