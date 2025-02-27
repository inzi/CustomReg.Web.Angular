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
let menuItem = 'MembershipSettings';
let regex = new RegExp(config.eventName, 'g');

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);
  regex = new RegExp(config.eventName, 'g');

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
  await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
  //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
});

test.describe('Event Settings Members', { tag: ['@regression', '@service-fees-and-taxes', '@fees-only', '@taxes-only'] }, () => {
  test('should save off member registration link', async ({ page }) => {
    let link = '' + (await page.getByRole('link', { name: 'Online Registration ' }).getAttribute('href'));
    config.memberRegistrationLink = link;
    // save off test config
    let data = JSON.stringify(config);
    fs.writeFileSync('test-config.json', data);
  });

  test('should add a member via pop-up', async ({ page }) => {
    await page.waitForTimeout(1000);

    await page.getByRole('button', { name: ' Add or Edit Single Member' }).click();
    await page.waitForTimeout(1000);
    await page.locator('input[name="memberId"]').click();
    await page.locator('input[name="memberId"]').fill('123456', { force: true });
    await page.locator('input[name="memberId"]').blur();
    await page.waitForTimeout(1000);

    await page.locator('input[name="type"]').click();
    await page.locator('input[name="type"]').fill('M', { force: true });
    await page.locator('input[name="type"]').blur();
    await page.waitForTimeout(300);

    await page.locator('input[name="firstName"]').click();
    await page.locator('input[name="firstName"]').fill('Test', { force: true });
    await page.locator('input[name="firstName"]').blur();
    await page.waitForTimeout(500);

    await page.locator('input[name="lastName"]').click();
    await page.locator('input[name="lastName"]').fill('Member', { force: true });
    await page.locator('input[name="lastName"]').blur();
    await page.waitForTimeout(500);

    await page.locator('input[name="title"]').click();
    await page.locator('input[name="title"]').fill('Developer', { force: true });
    await page.locator('input[name="title"]').blur();
    await page.waitForTimeout(500);

    await page.locator('input[name="emailAddress"]').click();
    await page.locator('input[name="emailAddress"]').fill('test@customreg.com', { force: true });
    await page.locator('input[name="emailAddress"]').blur();
    await page.waitForTimeout(500);

    await page.locator('input[name="companyName"]').click();
    await page.locator('input[name="companyName"]').fill('Custom Reg, Inc.', { force: true });
    await page.locator('input[name="companyName"]').blur();
    await page.waitForTimeout(500);

    await page.locator('input[name="phoneNumber"]').click();
    await page.keyboard.type('2145551212');
    await page.waitForTimeout(500);

    await page.locator('input[name="addressLine1"]').click();
    await page.locator('input[name="addressLine1"]').fill('123 Any Street', { force: true });
    await page.locator('input[name="addressLine1"]').blur();
    await page.waitForTimeout(500);

    await page.locator('input[name="addressCity"]').click();
    await page.locator('input[name="addressCity"]').fill('Flower Mound', { force: true });
    await page.locator('input[name="addressCity"]').blur();
    await page.waitForTimeout(500);

    await page.locator('input[name="addressAdministrativeDivision"]').click();
    await page.locator('input[name="addressAdministrativeDivision"]').fill('Texas', { force: true });
    await page.locator('input[name="addressAdministrativeDivision"]').blur();
    await page.waitForTimeout(500);

    await page.locator('input[name="addressPostalCode"]').click();
    await page.locator('input[name="addressPostalCode"]').fill('75028', { force: true });
    await page.locator('input[name="addressPostalCode"]').blur();
    await page.waitForTimeout(500);

    await page.locator('input[name="addressCountry"]').click();
    await page.locator('input[name="addressCountry"]').fill('USA');
    await page.locator('input[name="addressCountry"]').blur();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Add Member' }).click();
    await page.waitForTimeout(1000);
    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
    await page.waitForTimeout(1000);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
    //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
    await page.waitForTimeout(1000);
    await page.getByRole('button', { name: 'Bulk Edit' }).click();
    await page.waitForTimeout(1000);
    await expect(page.getByRole('grid')).toContainText('123456');
    await expect(page.getByRole('grid')).toContainText('Test');
    await expect(page.getByRole('grid')).toContainText('Member');
    await expect(page.getByRole('grid')).toContainText('123 Any Street');
    await expect(page.getByRole('grid')).toContainText('test@customreg.com');
    await expect(page.getByRole('grid')).toContainText('+12145551212');
  });

  test('should import members from excel file', async ({ page }) => {
    test.setTimeout(240000);
    await page.waitForTimeout(1000);

    await page.getByRole('button', { name: ' Excel operations' }).click();
    await page.waitForTimeout(1000);

    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.locator('span.ui-button-text.ui-clickable').filter({ hasText: 'Import from excel' }).click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles(path.join(__dirname, './data/ImportMembersSampleFile.xlsx'));
    console.log('File uploaded, waiting for import to finish, this can take a while... (up to 2 minutes)');
    // wait for excel import to finish
    // await expect(page.getByText('All Members in file are imported')).toBeVisible();
    // wait for excel import to finish
    await page.waitForTimeout(110000);
    await page.goto('/app/main/events');
    // check notification message
    await page.getByTestId('header_notification_bar').locator('i').first().click();
    await expect(page.getByTestId('header_notification_bar')).toContainText('Member import process has been completed successfully. All Members in file are imported.');
    await page.getByTestId('header_notification_bar').locator('i').first().click();
    // check event members
    await page.locator(config.eventGoButtonLocator).click();
    await expect(page.getByTestId('kt_header_menu_wrapper').getByRole('heading')).toContainText(config.eventName);
    await page.locator('a').filter({ hasText: regex }).hover();
    await page.waitForTimeout(1000);
    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
    await page.waitForTimeout(1000);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
    //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
    await page.waitForTimeout(1000);
    await page.getByRole('button', { name: 'Bulk Edit' }).click();
    await page.waitForTimeout(1000);
    await expect(page.getByRole('grid')).toContainText('62');
    await expect(page.getByRole('grid')).toContainText('Phillip');
    await expect(page.getByRole('grid')).toContainText('Rocha');
    await expect(page.getByRole('grid')).toContainText('300');
    await expect(page.getByRole('grid')).toContainText('Christian');
    await expect(page.getByRole('grid')).toContainText('Hunter');
  });
});
