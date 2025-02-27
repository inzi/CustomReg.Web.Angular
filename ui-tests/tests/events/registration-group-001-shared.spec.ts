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
let menuItem = 'AttendeeGroups';

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);
  //console.log(config);

  regex = new RegExp(config.eventName, 'g');

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
  await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
});

test.describe('Group Registration', { tag: ['@regression', '@service-fees-and-taxes', '@fees-only', '@taxes-only'] }, () => {
  test('Should create Attendee Group', async ({ page }) => {
    await page.getByRole('link', { name: ' Attendee Groups' }).click();
    await page.waitForTimeout(1000);
    await page.getByRole('button', { name: ' Add New Group' }).click();
    await page.waitForTimeout(1000);
    await page.locator('input[name="groupName"]').click();
    await page.locator('input[name="groupName"]').fill('Epic Widgets Attendee Group');
    await page.waitForTimeout(1000);
    await page.locator('input[name="emailAddress"]').click();
    await page.locator('input[name="emailAddress"]').fill('test212@customreg.com');
    await page.waitForTimeout(1000);
    await page.locator('textarea[name="notes"]').click();
    await page.locator('textarea[name="notes"]').fill('Test Attendee Group for Epic Widgets.');
    await page.waitForTimeout(1000);
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('Saved successfully')).toBeVisible();
    await page.waitForTimeout(1000);

    let link = '' + (await page.getByRole('link', { name: 'Group Invite Url ' }).getAttribute('href'));
    config.groupRegistrationLink = link;
    // save off test config
    let data = JSON.stringify(config);
    fs.writeFileSync('test-config.json', data);
  });
});
