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
let menuItem = 'DemographicsSettings';

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
  await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
  //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
});

test.describe('Event Settings Demographic Items', { tag: '@create-master' }, () => {
  test('should add demographic item questions', async ({ page }) => {
    // console.log('Adding Demographic Items');
    // await page.screenshot({ path: `{testDir}/screenshots/demographics-debug-${Date.now()}.png` });
    await page.waitForTimeout(500);
    await page.waitForSelector('button.pq-demographics-add', { state: 'visible' });
    await page.waitForTimeout(500);
    await page.locator('.pq-demographics-add').click();
    await page.waitForTimeout(300);
    // await page.getByText('Add A Question').click();
    //await page.waitForLoadState('networkidle'); // let demos populate and load
    // await page.waitForTimeout(500);
    // await page.screenshot({ path: `{testDir}/screenshots/demographics-debug2-${Date.now()}.png` });
    await page.getByPlaceholder('What would you like to ask?').click();
    await page.getByPlaceholder('What would you like to ask?').fill('What is your favorite beer style');
    await page.waitForTimeout(500);
    await page.getByTestId('kt_wrapper').getByText('Dropdown').click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Answer Option' }).click();
    await page.waitForTimeout(500);
    await page.getByPlaceholder('Demographic Answer').click();
    await page.getByPlaceholder('Demographic Answer').fill('Pilsner');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Answer Option' }).click();
    await page.waitForTimeout(500);
    await page.getByPlaceholder('Demographic Answer').nth(1).click();
    await page.getByPlaceholder('Demographic Answer').nth(1).fill('Stout');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Answer Option' }).click();
    await page.waitForTimeout(500);
    await page.getByPlaceholder('Demographic Answer').nth(2).click();
    await page.getByPlaceholder('Demographic Answer').nth(2).fill('IPA');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Answer Option' }).click();
    await page.waitForTimeout(500);
    await page.getByPlaceholder('Demographic Answer').nth(3).click();
    await page.getByPlaceholder('Demographic Answer').nth(3).fill('Wheat');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Answer Option' }).click();
    await page.waitForTimeout(500);
    await page.getByPlaceholder('Demographic Answer').nth(4).click();
    await page.getByPlaceholder('Demographic Answer').nth(4).fill('Belgian');
    await page.waitForTimeout(500);
    await page.getByText('Add A Question').click();
    await page.waitForTimeout(500);
    await page.getByPlaceholder('What would you like to ask?').nth(1).click();
    await page.getByPlaceholder('What would you like to ask?').nth(1).fill('Do you like pretzels with your beer');
    await page.waitForTimeout(500);
    await page.getByText('Radio List').nth(1).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Answer Option' }).nth(1).click();
    await page.waitForTimeout(500);
    await page.locator('div:nth-child(2) > .card-body > .list-group > .list-group-item > .row > div > .form-control').click();
    await page.locator('div:nth-child(2) > .card-body > .list-group > .list-group-item > .row > div > .form-control').fill('Yes');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Answer Option' }).nth(1).click();
    await page.waitForTimeout(500);
    await page.locator('div:nth-child(2) > .card-body > .list-group > li:nth-child(2) > .row > div > .form-control').click();
    await page.locator('div:nth-child(2) > .card-body > .list-group > li:nth-child(2) > .row > div > .form-control').fill('No');
    await page.waitForTimeout(500);
    await page.getByText('Add A Question').click();
    await page.waitForTimeout(500);
    await page.getByText('Checkbox List').nth(2).click();
    await page.waitForTimeout(500);
    await page.getByPlaceholder('What would you like to ask?').nth(2).click();
    await page.getByPlaceholder('What would you like to ask?').nth(2).fill('What are your favorite Hops');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Answer Option' }).nth(2).click();
    await page.waitForTimeout(500);
    await page.locator('div:nth-child(3) > .card-body > .list-group > .list-group-item > .row > div > .form-control').click();
    await page.locator('div:nth-child(3) > .card-body > .list-group > .list-group-item > .row > div > .form-control').fill('Simcoe');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Answer Option' }).nth(2).click();
    await page.waitForTimeout(500);
    await page.locator('div:nth-child(3) > .card-body > .list-group > li:nth-child(2) > .row > div > .form-control').click();
    await page.waitForTimeout(500);
    await page.locator('div:nth-child(3) > .card-body > .list-group > li:nth-child(2) > .row > div > .form-control').fill('Hauertauer');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Answer Option' }).nth(2).click();
    await page.waitForTimeout(500);
    await page.locator('div:nth-child(3) > .card-body > .list-group > li:nth-child(3) > .row > div > .form-control').click();
    await page.locator('div:nth-child(3) > .card-body > .list-group > li:nth-child(3) > .row > div > .form-control').fill('Admiral');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Answer Option' }).nth(2).click();
    await page.waitForTimeout(500);
    await page.locator('div:nth-child(3) > .card-body > .list-group > li:nth-child(4) > .row > div > .form-control').click();
    await page.locator('div:nth-child(3) > .card-body > .list-group > li:nth-child(4) > .row > div > .form-control').fill('Amarillo');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Answer Option' }).nth(2).click();
    await page.waitForTimeout(500);
    await page.locator('div:nth-child(3) > .card-body > .list-group > li:nth-child(5) > .row > div > .form-control').click();
    await page.locator('div:nth-child(3) > .card-body > .list-group > li:nth-child(5) > .row > div > .form-control').fill('Cascade');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Answer Option' }).nth(2).click();
    await page.waitForTimeout(500);
    await page.locator('li:nth-child(6) > .row > div > .form-control').click();
    await page.locator('li:nth-child(6) > .row > div > .form-control').fill('Centennial');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Save' }).click();
    await page.waitForTimeout(500);
    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
    await page.waitForTimeout(500);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
    //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
    await page.waitForTimeout(500);
    await expect(page.getByRole('table')).toContainText('Do you like pretzels with your beer');
    await expect(page.getByRole('table')).toContainText('Yes');
    await expect(page.getByRole('table')).toContainText('No');
    await expect(page.getByRole('table')).toContainText('What is your favorite beer style');
    await expect(page.getByRole('table')).toContainText('Pilsner');
    await expect(page.getByRole('table')).toContainText('Stout');
    await expect(page.getByRole('table')).toContainText('IPA');
    await expect(page.getByRole('table')).toContainText('Wheat');
    await expect(page.getByRole('table')).toContainText('Belgian');
    await expect(page.getByRole('table')).toContainText('What are your favorite Hops');
    await expect(page.getByRole('table')).toContainText('Simcoe');
    await expect(page.getByRole('table')).toContainText('Hauertauer');
    await expect(page.getByRole('table')).toContainText('Admiral');
    await expect(page.getByRole('table')).toContainText('Amarillo');
    await expect(page.getByRole('table')).toContainText('Cascade');
    await expect(page.getByRole('table')).toContainText('Centennial');

    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
    await page.waitForTimeout(500);
    await expect(page.locator('[name="demographics"]')).toBeChecked();
  });
});
