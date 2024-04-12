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
    // wait for excel import to finish
    await page.waitForTimeout(10000);
    await page.goto('/app/main/events');
    // check notification message
    await page.getByTestId('notificationIcon').locator('i').click();
    await expect(page.locator('perfect-scrollbar')).toContainText(
      'Registrant import process has been completed successfully. All Registrants in file are imported.',
    );
    // check event stats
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

  test('should add Attendee from Attendee Page', async ({ page }) => {
    await page.getByRole('link', { name: ' Attendees' }).click();
    await page.getByRole('button', { name: ' Add New Attendee' }).click();
    await page.getByTestId('email').click();
    await page.getByTestId('email').fill('test201@customreg.com');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.getByTestId('first-name').click();
    await page.getByTestId('first-name').fill('Test');
    await page.getByTestId('first-name').press('Tab');
    await page.getByTestId('last-name').fill('Attendee');
    await page.getByTestId('last-name').press('Tab');
    await page.getByTestId('company-name').fill('Widgets R Us');
    await page.getByTestId('company-name').press('Tab');
    await page.getByTestId('title').fill('Developer');
    await page.getByTestId('title').press('Tab');
    await page.locator('app-address-input').getByRole('textbox').first().fill('123 Any St');
    await page.locator('app-address-input').getByRole('textbox').first().press('Tab');
    await page.locator('app-address-input').getByRole('textbox').nth(1).press('Tab');
    await page.locator('app-address-input').getByRole('textbox').nth(2).fill('Flower Mound');
    await page.locator('app-address-input').getByRole('textbox').nth(2).press('Tab');
    await page.getByRole('combobox').first().press('Tab');
    await page.locator('app-address-input').getByRole('textbox').nth(3).fill('75028');
    await page.locator('app-address-input').getByRole('textbox').nth(3).press('Tab');
    await page.locator('demographics-dropdown').getByRole('combobox').selectOption('Stout');
    await page.getByLabel('Yes').check();
    await page.getByPlaceholder('(201) 555-').click();
    await page.getByPlaceholder('(201) 555-').fill('+12145551212');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.getByLabel('Full Conference').check();
    await page.getByRole('button', { name: 'Checkout ' }).click();
    await page.getByRole('button', { name: 'Register without Payment' }).click();
    await expect(page.getByTestId('confirmation-page')).toContainText('Thanks for Registering!');
    await page.goto('/app/main/events');
    await page.locator(`id=${eventNameLocator}`).click();
    await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
    await page.getByRole('link', { name: ' Dashboard' }).click();
    await page.getByRole('link', { name: ' Attendees' }).click();
    await expect(page.locator('#pr_id_11-table')).toContainText('Test');
    await expect(page.locator('#pr_id_11-table')).toContainText('Attendee');
    await expect(page.locator('#pr_id_11-table')).toContainText('Widgets R Us');
    await expect(page.locator('#pr_id_11-table')).toContainText('Full Conference');
  });

  test('Should edit Attendee', async ({ page }) => {
    await page.getByRole('link', { name: ' Attendees' }).click();
    await page.goto('http://localhost:4200/');
    await page.goto('http://localhost:4200/app/main/events');
    await page.getByTestId('TEST_EVENT_20240412T14:04').click();
    await page.getByRole('link', { name: ' Attendees' }).click();
    await page.getByRole('cell', { name: 'Test' }).click();
    await page.getByRole('button', { name: '' }).first().click();
    await page.locator('app-address-input').getByRole('textbox').first().click();
    await page.locator('app-address-input').getByRole('textbox').first().fill('123 Any St');
    await page.locator('app-address-input').getByRole('textbox').nth(2).click();
    await page.locator('app-address-input').getByRole('textbox').nth(2).fill('Flower Mound');
    await page.getByRole('combobox').nth(1).selectOption('Texas');
    await page.locator('app-address-input').getByRole('textbox').nth(3).click();
    await page.locator('app-address-input').getByRole('textbox').nth(3).fill('75028');
    await page.getByRole('tab', { name: ' Demographics' }).click();
    await page.getByLabel('No').check();
    await page.getByRole('tab', { name: ' Notes' }).click();
    await page.locator('textarea[name="notes"]').click();
    await page.locator('textarea[name="notes"]').fill('This is a test note');
    await page.getByRole('button', { name: ' Save' }).click();
    await page.getByRole('button', { name: '' }).first().click();
    await expect(page.locator('app-address-input').getByRole('textbox').first()).toHaveValue('123 Any St');
    await expect(page.locator('app-address-input').getByRole('textbox').nth(2)).toHaveValue('Flower Mound');
    await expect(page.getByRole('combobox').nth(1)).toHaveValue('Texas');
    await expect(page.locator('app-address-input').getByRole('textbox').nth(3)).toHaveValue('75028');
    await page.getByRole('tab', { name: ' Demographics' }).click();
    await expect(page.getByLabel('No')).toBeChecked();
    await page.getByRole('tab', { name: ' Notes' }).click();
    await expect(page.locator('textarea[name="notes"]')).toHaveValue('This is a test note');
    await page.getByRole('button', { name: ' Save' }).click();
  });

  test('Should edit Attendee packages', async ({ page }) => {
    await page.getByRole('link', { name: ' Attendees' }).click();
    await page.getByRole('cell', { name: 'Test' }).click();
    await page.locator('registrant-manage-products').getByRole('button', { name: '' }).click();
    await page.getByLabel('One Day').check();
    await page.getByRole('button', { name: ' Save' }).click();
    await expect(page.locator('registrant-manage-products')).toContainText('One Day');
    await expect(page.locator('registrant-manage-products')).toContainText('$25.00');
  });

  test('Should edit Attendee Selections', async ({ page }) => {
    await page.getByRole('link', { name: ' Attendees' }).click();
    await page.getByRole('cell', { name: 'Test' }).click();
    await page.locator('registrant-manage-products').getByRole('button', { name: '' }).click();
    await page.getByLabel('Keynote').check();
    await page.getByLabel('T-shirt').check();
    await page.getByRole('button', { name: ' Save' }).click();
    await expect(page.locator('registrant-manage-products')).toContainText('Keynote');
    await expect(page.locator('registrant-manage-products')).toContainText('$10.00');
    await expect(page.locator('registrant-manage-products')).toContainText('T-shirt');
    await expect(page.locator('registrant-manage-products')).toContainText('$25.00');
  });

  test.skip('Should make Attendee Payment via Check', async ({ page }) => {
    await page.getByRole('link', { name: ' Attendees' }).click();
    await page.getByRole('cell', { name: 'Test' }).click();
    await page.getByRole('button', { name: 'Pay' }).click();
    await page.getByText('with Check').click();
    await page.getByPlaceholder('Description').click();
    await page.getByPlaceholder('Description').fill('Check #1045');
    await page.getByRole('button', { name: ' Save' }).click();
    await page.getByRole('button', { name: 'Ok' }).click();
  });
});
