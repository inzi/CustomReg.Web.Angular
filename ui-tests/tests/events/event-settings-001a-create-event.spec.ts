import { test, expect, type Page } from '@playwright/test';
import { TestConfig } from '../shared/test-config';
const fs = require('fs');

test.use({
  viewport: {
    height: 1080,
    width: 1920,
  },
});

test('Create Test Master Event', { tag: '@create-master' }, async ({ page }) => {
  let config: TestConfig = new TestConfig();
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);
  //// console.log(config);

  let eventName = 'E2E Test Master Do Not Touch';
  // set event locator to eventName Uppercase with underscores
  let eventLocator = eventName.replace(/\s+/g, '_').toUpperCase();
  let eventClassLocator = '.pw-event-name-' + eventName.replace(/[^a-zA-Z0-9]/g, '-');
  let eventGoButtonLocator = '.pw-event-go-' + eventName.replace(/[^a-zA-Z0-9]/g, '-');
  config.eventName = eventName;
  config.eventClassLocator = eventClassLocator;
  config.eventNameLocator = eventLocator;
  config.eventClassLocator = eventClassLocator;
  config.eventSafeCssName = eventName.replace(/[^a-zA-Z0-9]/g, '-');
  config.eventGoButtonLocator = eventGoButtonLocator;
  config.eventId = '';
  // save off test config
  let data = JSON.stringify(config);
  fs.writeFileSync('test-config.json', data);

  // goto events page
  await page.goto('/app/main/events');

  // wait for events list to load
  await page.waitForSelector('.events-list-item');

  // if event exists, delete it
  // console.log('selecting by class ' + config.eventClassLocator);
  let eventCount = await page.locator(config.eventClassLocator).count();
  // console.log('eventCount: ' + eventCount);
  //"pw-event-name-Test-Master"

  while (eventCount-- > 0) {
    var event = await page.locator(config.eventClassLocator).first();
    // console.log('Deleting existing event: ' + config.eventName);
    await event.click();
    await page.locator('.pw-event-delete').click();
    await page.waitForTimeout(500);
    page.locator('.swal2-confirm').click();
    await page.waitForTimeout(500);
    await page.waitForSelector('.events-list-item'); // wait for list to reload
  }
  await page.waitForTimeout(500);
  // create master event used for tests

  await page.getByRole('button').filter({ hasText: 'Create New Event' }).click();
  await page.locator('input[name="name"]').click();
  await page.locator('input[name="name"]').fill(config.eventName);
  await page.getByRole('button').filter({ hasText: 'Save' }).click();
  // navigate to event dashboard
  await page.waitForSelector(config.eventGoButtonLocator);
  let eventId = await page.locator(config.eventGoButtonLocator).getAttribute('eventid');
  config.eventId = eventId + '';
  data = JSON.stringify(config);
  fs.writeFileSync('test-config.json', data);
  await page.locator(config.eventGoButtonLocator).click();
  await expect(page.getByRole('link').filter({ hasText: 'E2E Test Master Do Not Touch' })).toBeVisible();
});
