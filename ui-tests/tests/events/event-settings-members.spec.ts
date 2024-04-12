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
  await page.getByRole('link', { name: ' Event Settings' }).click();
});

test.describe('Event Settings Members', () => {
  test('should add a member via pop-up', async ({ page }) => {
    await page.getByRole('link', { name: ' Members' }).click();
    await page.getByRole('button', { name: ' Add or Edit Single Member' }).click();
    await page.locator('input[name="memberId"]').click();
    await page.locator('input[name="memberId"]').fill('123456');
    await page.locator('input[name="memberId"]').blur();
    await page.locator('input[name="type"]').click();
    await page.locator('input[name="type"]').fill('M');
    await page.locator('input[name="type"]').blur();
    await page.locator('input[name="firstName"]').click();
    await page.locator('input[name="firstName"]').fill('Test');
    await page.locator('input[name="firstName"]').blur();
    await page.locator('input[name="lastName"]').click();
    await page.locator('input[name="lastName"]').fill('Member');
    await page.locator('input[name="lastName"]').blur();
    await page.locator('input[name="title"]').click();
    await page.locator('input[name="title"]').fill('CEO');
    await page.locator('input[name="title"]').blur();
    await page.locator('input[name="emailAddress"]').click();
    await page.locator('input[name="emailAddress"]').fill('test@customreg.com');
    await page.locator('input[name="emailAddress"]').blur();
    await page.locator('input[name="companyName"]').click();
    await page.locator('input[name="companyName"]').fill('Custom Registration, Inc.');
    await page.locator('input[name="companyName"]').blur();
    await page.locator('input[name="phoneNumber"]').click();
    await page.locator('input[name="phoneNumber"]').fill('+12145551212');
    await page.locator('input[name="phoneNumber"]').blur();
    await page.locator('input[name="addressLine1"]').click();
    await page.locator('input[name="addressLine1"]').fill('123 Any Street');
    await page.locator('input[name="addressLine1"]').blur();
    await page.locator('input[name="addressCity"]').click();
    await page.locator('input[name="addressCity"]').fill('Flower Mound');
    await page.locator('input[name="addressCity"]').blur();
    await page.locator('input[name="addressAdministrativeDivision"]').click();
    await page.locator('input[name="addressAdministrativeDivision"]').fill('Texas');
    await page.locator('input[name="addressAdministrativeDivision"]').blur();
    await page.locator('input[name="addressPostalCode"]').click();
    await page.locator('input[name="addressPostalCode"]').fill('75028');
    await page.locator('input[name="addressPostalCode"]').blur();
    await page.locator('input[name="addressCountry"]').click();
    await page.locator('input[name="addressCountry"]').fill('United States');
    await page.getByRole('button', { name: ' Add Member' }).click();
  });

  test('should import members from excel file', async ({ page }) => {
    await page.getByRole('link', { name: ' Members' }).click();
    await page.getByRole('button', { name: ' Excel operations' }).click();
    await page.setInputFiles('input[type="file"]', './tests/events/data/ImportMembersSampleFile.xlsx');
    await page.getByRole('link', { name: ' Import from excel' }).click();
    // wait for excel import to finish
    await page.waitForTimeout(10000);
    await page.goto('/app/main/events');
    // check notification message
    await page.getByTestId('notificationIcon').locator('i').click();
    await expect(page.locator('perfect-scrollbar')).toContainText(
      'Member import process has been completed successfully. All Members in file are imported.',
    );
    // check event members
    await page.locator(`id=${eventNameLocator}`).click();
    await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
    await page.getByRole('link', { name: ' Dashboard' }).click();
    await page.getByRole('link', { name: ' Event Settings' }).click();
    await page.getByRole('link', { name: ' Members' }).click();
    await page.getByRole('button', { name: 'Bulk Edit' }).click();
    await expect(page.getByRole('grid')).toContainText('62');
    await expect(page.getByRole('grid')).toContainText('Phillip');
    await expect(page.getByRole('grid')).toContainText('Rocha');
    await expect(page.getByRole('grid')).toContainText('300');
    await expect(page.getByRole('grid')).toContainText('Christian');
    await expect(page.getByRole('grid')).toContainText('Hunter');
  });
});
