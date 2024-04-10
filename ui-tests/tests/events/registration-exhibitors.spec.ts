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

test.describe('Member Registration', () => {
    test('Should add an exhibitor', async ({ page }) => {
      await page.getByRole('link', { name: ' Exhibitors' }).click();
      await page.getByRole('button', { name: ' Add Exhibiting Company' }).click();
      await page.locator('input[name="companyName"]').click();
      await page.locator('input[name="companyName"]').fill('Epic Widgets, Inc.');
      await page.locator('input[name="companyName"]').press('Tab');
      await page.locator('input[name="boothNumber"]').fill('101');
      await page.locator('input[name="boothNumber"]').press('Tab');
      await page.locator('input[name="emailAddress"]').fill('widgets@customreg.com');
      await page.locator('input[name="emailAddress"]').press('Tab');
      await page.getByRole('combobox', { name: 'United States: +' }).press('Tab');
      await page.getByPlaceholder('(201) 555-').fill('1234561231');
      await page.locator('app-address-input').getByRole('textbox').first().click();
      await page.locator('app-address-input').getByRole('textbox').first().fill('505 Albuquerque St');
      await page.locator('app-address-input').getByRole('textbox').first().press('Tab');
      await page.locator('app-address-input').getByRole('textbox').nth(1).press('Tab');
      await page.locator('app-address-input').getByRole('textbox').nth(2).fill('Dallas');
      await page.locator('app-address-input').getByRole('textbox').nth(2).press('Tab');
      await page.getByRole('combobox').nth(1).selectOption('Tennessee');
      await page.getByRole('combobox').nth(1).selectOption('Texas');
      await page.locator('app-address-input').getByRole('textbox').nth(3).click();
      await page.locator('app-address-input').getByRole('textbox').nth(3).fill('76210');
      await page.locator('app-address-input').getByRole('textbox').nth(3).press('Tab');
      await page.getByRole('tab', { name: ' Allotments' }).click();
      await page.getByRole('button', { name: ' Save' }).click();
      await expect(page.getByTestId('pr_id_13-table').locator('tbody')).toContainText('Epic Widgets, Inc.');
      await expect(page.getByTestId('pr_id_13-table').locator('tbody')).toContainText('101');  
    });
});