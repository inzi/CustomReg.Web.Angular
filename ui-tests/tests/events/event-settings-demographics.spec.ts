import { test, expect, type Page } from '@playwright/test';

test.use({
  viewport: {
    height: 1080,
    width: 1920,
  },
});

test.beforeEach(async ({ page }) => {
  await page.goto('/app/main/events');
});

test.describe('Event Settings Demographic Items', () => {
  test('should add demographic item questions', async ({ page }) => {
    const eventName: string = process.env.EventName ? process.env.EventName : 'My Event';
    const eventNameLocator: string = process.env.EventNameLocator ? process.env.EventNameLocator : 'MY_EVENT';

    await page.locator(`id=${eventNameLocator}`).click();
    await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
    await page.getByRole('link', { name: ' Dashboard' }).click();
    await page.getByRole('link', { name: ' Event Settings' }).click();
    await page.getByRole('link', { name: ' Demographics' }).click();
    await page.getByRole('button', { name: ' Add A Question' }).click();
    await page.getByPlaceholder('What would you like to ask?').click();
    await page.getByPlaceholder('What would you like to ask?').fill('What is your favorite beer style');
    await page.getByRole('radio', { name: 'Dropdown ' }).click();
    await page.getByRole('button', { name: ' Add Answer Option' }).click();
    await page.getByPlaceholder('Demographic Answer').click();
    await page.getByPlaceholder('Demographic Answer').fill('Pilsner');
    await page.getByRole('button', { name: ' Add Answer Option' }).click();
    await page.getByPlaceholder('Demographic Answer').nth(1).click();
    await page.getByPlaceholder('Demographic Answer').nth(1).fill('Stout');
    await page.getByRole('button', { name: ' Add Answer Option' }).click();
    await page.getByPlaceholder('Demographic Answer').nth(2).click();
    await page.getByPlaceholder('Demographic Answer').nth(2).fill('IPA');
    await page.getByRole('button', { name: ' Add Answer Option' }).click();
    await page.getByPlaceholder('Demographic Answer').nth(3).click();
    await page.getByPlaceholder('Demographic Answer').nth(3).fill('Wheat');
    await page.getByRole('button', { name: ' Add Answer Option' }).click();
    await page.getByPlaceholder('Demographic Answer').nth(4).click();
    await page.getByPlaceholder('Demographic Answer').nth(4).fill('Belgian');
    await page.getByRole('button', { name: ' Add A Question' }).click();
    await page.getByPlaceholder('What would you like to ask?').nth(1).click();
    await page.getByPlaceholder('What would you like to ask?').nth(1).fill('Do you like pretzels with your beer');
    await page.getByRole('radio', { name: 'Radio List ' }).nth(1).click();
    await page.getByRole('button', { name: ' Add Answer Option' }).nth(1).click();
    await page
      .locator('div:nth-child(2) > .card-body > .list-group > .list-group-item > .row > div > .form-control')
      .click();
    await page
      .locator('div:nth-child(2) > .card-body > .list-group > .list-group-item > .row > div > .form-control')
      .fill('Yes');
    await page.getByRole('button', { name: ' Add Answer Option' }).nth(1).click();
    await page
      .locator('div:nth-child(2) > .card-body > .list-group > li:nth-child(2) > .row > div > .form-control')
      .click();
    await page
      .locator('div:nth-child(2) > .card-body > .list-group > li:nth-child(2) > .row > div > .form-control')
      .fill('No');
    await page.getByRole('button', { name: ' Add A Question' }).click();
    await page.getByRole('radio', { name: 'Checkbox List ' }).nth(2).click();
    await page.getByPlaceholder('What would you like to ask?').nth(2).click();
    await page.getByPlaceholder('What would you like to ask?').nth(2).fill('What are your favorite Hops');
    await page.getByRole('button', { name: ' Add Answer Option' }).nth(2).click();
    await page
      .locator('div:nth-child(3) > .card-body > .list-group > .list-group-item > .row > div > .form-control')
      .click();
    await page
      .locator('div:nth-child(3) > .card-body > .list-group > .list-group-item > .row > div > .form-control')
      .fill('Simcoe');
    await page.getByRole('button', { name: ' Add Answer Option' }).nth(2).click();
    await page
      .locator('div:nth-child(3) > .card-body > .list-group > li:nth-child(2) > .row > div > .form-control')
      .click();
    await page
      .locator('div:nth-child(3) > .card-body > .list-group > li:nth-child(2) > .row > div > .form-control')
      .fill('Hauertauer');
    await page.getByRole('button', { name: ' Add Answer Option' }).nth(2).click();
    await page
      .locator('div:nth-child(3) > .card-body > .list-group > li:nth-child(3) > .row > div > .form-control')
      .click();
    await page
      .locator('div:nth-child(3) > .card-body > .list-group > li:nth-child(3) > .row > div > .form-control')
      .fill('Admiral');
    await page.getByRole('button', { name: ' Add Answer Option' }).nth(2).click();
    await page
      .locator('div:nth-child(3) > .card-body > .list-group > li:nth-child(4) > .row > div > .form-control')
      .click();
    await page
      .locator('div:nth-child(3) > .card-body > .list-group > li:nth-child(4) > .row > div > .form-control')
      .fill('Amarillo');
    await page.getByRole('button', { name: ' Add Answer Option' }).nth(2).click();
    await page
      .locator('div:nth-child(3) > .card-body > .list-group > li:nth-child(5) > .row > div > .form-control')
      .click();
    await page
      .locator('div:nth-child(3) > .card-body > .list-group > li:nth-child(5) > .row > div > .form-control')
      .fill('Cascade');
    await page.getByRole('button', { name: ' Add Answer Option' }).nth(2).click();
    await page.locator('li:nth-child(6) > .row > div > .form-control').click();
    await page.locator('li:nth-child(6) > .row > div > .form-control').fill('Centennial');
    await page.getByRole('button', { name: ' Save' }).click();
    await page.getByRole('link', { name: ' Dashboard' }).click();
    await page.getByRole('link', { name: ' Event Settings' }).click();
    await page.getByRole('link', { name: ' Demographics' }).click();
    await expect(page.getByRole('table')).toContainText('Do you like pretzels with your beer');
    await expect(page.getByRole('table')).toContainText('Yes');
    await expect(page.getByRole('table')).toContainText('No');
    await expect(page.getByRole('table')).toContainText('What is your favorite beer style');
    await expect(page.getByRole('table')).toContainText('Pilsner');
    await expect(page.getByRole('table')).toContainText('Stout');
    await expect(page.getByRole('table')).toContainText('IPA');
    await expect(page.getByRole('table')).toContainText('Wheat');
    await expect(page.getByRole('table')).toContainText('Belgian');
    await expect(page.getByTestId('kt_content').locator('tbody')).toContainText('What are your favorite Hops');
    await expect(page.getByTestId('kt_content').locator('tbody')).toContainText('Simcoe');
    await expect(page.getByTestId('kt_content').locator('tbody')).toContainText('Hauertauer');
    await expect(page.getByTestId('kt_content').locator('tbody')).toContainText('Admiral');
    await expect(page.getByTestId('kt_content').locator('tbody')).toContainText('Amarillo');
    await expect(page.getByTestId('kt_content').locator('tbody')).toContainText('Cascade');
    await expect(page.getByTestId('kt_content').locator('tbody')).toContainText('Centennial');
    await page.getByRole('link', { name: ' Dashboard' }).click();
    await expect(page.locator('id=setDemographic')).toBeChecked();
  });
});
