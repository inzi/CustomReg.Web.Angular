import { test, expect, type Page } from '@playwright/test';
import path from 'node:path';

test.use({
  viewport: {
    height: 1080,
    width: 1920,
  },
});

const eventName: string = process.env.EventName ? process.env.EventName : 'My Event';
const eventNameLocator: string = process.env.EventNameLocator ? process.env.EventNameLocator : 'MY_EVENT';

test.beforeEach(async ({ page }) => {
  // Subscribe to 'request' and 'response' events.
  // page.on('request', request => console.log('>>', request.method(), request.url(), request.postData()));
  // page.on('response', response => console.log('<<', response.status(), response.url(), response.body()));
  // page.on('console', msg => console.log(msg.text()));
  await page.goto('/app/main/events');
  await page.locator(`id=${eventNameLocator}`).click();
  await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
  await page.getByRole('link', { name: ' Dashboard' }).click();
});

test.describe('Attendee Registration', () => {
  test('should import Attendees from excel file', async ({ page }) => {
    await page.getByRole('link', { name: ' Attendees' }).click();
    await page.getByRole('button', { name: ' Excel operations' }).click();
    await page.setInputFiles('input[type="file"]', './tests/events/data/ImportRegistrantsSampleFile.xlsx');
    await page.getByRole('link', { name: ' Import from excel' }).click();
    await page.waitForTimeout(10000);
    await page.goto('/app/main/events');
    await page.locator(`id=${eventNameLocator}`).click();
    await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
    await page.getByRole('link', { name: ' Dashboard' }).click();
    await expect(page.locator('widget-high-level')).toContainText('100');
    await expect(page.locator('ngx-charts-advanced-legend')).toContainText('67');
    await expect(page.locator('ngx-charts-advanced-legend')).toContainText('33');
    await expect(page.getByRole('table')).toContainText('George Buchanan');
    await expect(page.getByRole('table')).toContainText('Risus Corp.');
    await expect(page.getByRole('table')).toContainText('Attendee');
    await expect(page.getByRole('table')).toContainText('Nita Nash');
    await expect(page.getByRole('table')).toContainText('Diam Proin LLP');
    await expect(page.getByRole('table')).toContainText('Exhibitor');
  });

  test('should import proper values from excel file', async ({ page }) => {
    await page.getByRole('link', { name: ' Attendees' }).click();
    await page.getByRole('cell', { name: 'George' }).click();
    await expect(page.locator('registrant-details')).toContainText('George Buchanan');
    await expect(page.locator('registrant-details')).toContainText('Risus Corp.');
    await expect(page.locator('registrant-details')).toContainText('testuser200@customreg.com');
    await expect(page.locator('address')).toContainText('755-1867 Sociis Ave Bozeman Montana 68-362 United States');
    await expect(page.locator('registrant-details')).toContainText('1 (771) 384-4855');
    await expect(page.locator('registrant-manage-products')).toContainText('One Day');
    await expect(page.locator('registrant-manage-products')).toContainText('Grand Total: $0.00');
    await expect(page.getByTestId('kt_content').getByRole('paragraph')).toContainText('No payments');
    await expect(page.locator('registrant-details')).toContainText('Paid In Full');
  });
});
