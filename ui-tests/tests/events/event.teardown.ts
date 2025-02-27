import { test as teardown, expect } from '@playwright/test';
import { TestConfig } from '../shared/test-config';
const fs = require('fs');

teardown.use({
  viewport: {
    height: 1080,
    width: 1920,
  },
});

let config: TestConfig = new TestConfig();
let regex = new RegExp(config.eventName, 'g');

teardown('tear down test objects', async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);
  regex = new RegExp(config.eventName, 'g');

  await page.goto('/app/main/events');
  await page.getByRole('link', { name: ' Events' }).click();
  await page.getByRole('cell', { name: regex }).click();
  await page.getByTitle('Delete').click();
  await page.getByRole('button', { name: 'Yes' }).click();
  await expect(page.locator(`[id="select-${config.eventNameLocator}"]`)).not.toBeVisible();
});
