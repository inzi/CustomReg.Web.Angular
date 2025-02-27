import { test, expect, type Page } from '@playwright/test';
import { TestConfig } from '../shared/test-config';
const fs = require('fs');

test.use({
  viewport: {
    height: 1080,
    width: 1920,
  },
});

test('Copy Test Master Event for Test Run', { tag: ['@regression', '@service-fees-and-taxes', '@fees-only', '@taxes-only'] }, async ({ page }) => {
  let config: TestConfig = new TestConfig();
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);
  //console.log(config);

  let _eventClassLocator = config.eventClassLocator;
  if (_eventClassLocator === '') {
    _eventClassLocator = config.eventName.replace(/[^a-zA-Z0-9]/g, '-');
    _eventClassLocator = '.pw-event-name-' + _eventClassLocator;
    config.eventClassLocator = _eventClassLocator;
  }
  let date = new Date();
  let formattedDate =
    date.getFullYear() +
    '-' +
    ('0' + (date.getMonth() + 1)).slice(-2) +
    '-' +
    ('0' + date.getDate()).slice(-2) +
    '-' +
    ('0' + date.getHours()).slice(-2) +
    '-' +
    ('0' + date.getMinutes()).slice(-2) +
    '-' +
    ('0' + date.getSeconds()).slice(-2);

  let copiedEventName = formattedDate + ' event';
  // goto events page
  await page.goto('/app/main/events');
  // wait for events list to load
  await page.waitForSelector('.events-list-item');

  // click on the Test Master Event.
  await page.locator('.pw-event-name-E2E-Test-Master-Do-Not-Touch').click();
  // click .pw-event-copy button
  await page.locator('.pw-event-copy').click();
  // select the new copy
  await page.locator('.pw-event-name-E2E-Test-Master-Do-Not-Touch-Copy').click();
  await page.waitForTimeout(500);
  await page.getByText('Edit').click();
  await page.waitForTimeout(500);
  // rename the copy
  await page.locator('input[name="name"]').click();
  await page.locator('input[name="name"]').press('Shift+Home');
  await page.locator('input[name="name"]').fill(copiedEventName);
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: ' Save' }).click();
  await page.waitForTimeout(500);

  // reset environment to test against cloned event
  config.eventName = copiedEventName;
  config.eventNameLocator = copiedEventName.replace(/\s+/g, '_').toUpperCase();
  config.eventClassLocator = '.pw-event-name-' + copiedEventName.replace(/[^a-zA-Z0-9]/g, '-');
  config.eventGoButtonLocator = '.pw-event-go-' + copiedEventName.replace(/[^a-zA-Z0-9]/g, '-');
  config.eventSafeCssName = copiedEventName.replace(/[^a-zA-Z0-9]/g, '-');
  var eventId = '' + (await page.locator(config.eventGoButtonLocator).getAttribute('eventid'));
  config.eventId = eventId;
  // save off test config
  let data = JSON.stringify(config);
  fs.writeFileSync('test-config.json', data);
  await page.waitForTimeout(500);

  // navigate to event dashboard
  await page.locator(config.eventGoButtonLocator).click();
});
