import { test, expect, type Page } from '@playwright/test';

test.use({
  viewport: {
    height: 1080,
    width: 1920,
  },
});

const eventName: string = process.env.EventName ? process.env.EventName : 'My Event';
const eventNameLocator: string = process.env.EventNameLocator ? process.env.EventNameLocator : 'MY_EVENT';

test.beforeEach(async ({ page }) => {
  await page.goto('/app/main/events');
  await page.locator(`id=${eventNameLocator}`).click();
  await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
  await page.getByRole('link', { name: ' Dashboard' }).click();
});

test.describe('Member Registration', () => {
  test('should be able to register using member link', async ({ page }) => {
    await page.getByRole('link', { name: ' Event Settings' }).click();
    await page.getByRole('link', { name: ' Members' }).click();
    await page.waitForTimeout(1000);

    let link = await page.locator('a[name="membershipLink"]').getAttribute('href');
    let memberUrl = link + '62';
    console.log('member link = ', memberUrl);

    await page.goto(memberUrl);
    await expect(page.locator('#email')).toHaveValue('testuser001@customreg.com');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await expect(page.locator('#first-name')).toHaveValue('Phillip');
    await expect(page.locator('#last-name')).toHaveValue('Rocha');
    await expect(page.locator('#company-name')).toHaveValue('Custom Registration, Inc.');
    await expect(page.locator('#title')).toHaveValue('CEO');
    await page.locator('app-address-input').getByRole('textbox').first().click();
    await page.locator('app-address-input').getByRole('textbox').first().fill('5198 Cras Avenue');
    await page.locator('app-address-input').getByRole('textbox').nth(2).click();
    await page.locator('app-address-input').getByRole('textbox').nth(2).fill('St. Petersburg');
    await page.locator('app-address-input').getByRole('textbox').nth(3).click();
    await page.locator('app-address-input').getByRole('textbox').nth(3).fill('50116');
    await page.locator('app-address-input').getByRole('textbox').nth(3).press('Tab');
    await page.getByLabel('Yes').check();
    await page.locator('demographics-dropdown').getByRole('combobox').selectOption('Stout');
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
    await expect(page.locator('#pr_id_11-table')).toContainText('Phillip');
    await expect(page.locator('#pr_id_11-table')).toContainText('Rocha');
    await expect(page.locator('#pr_id_11-table')).toContainText('Custom Registration, Inc.');
    await expect(page.locator('#pr_id_11-table')).toContainText('Full Conference');
  });
});
