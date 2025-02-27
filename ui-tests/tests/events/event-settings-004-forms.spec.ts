import { test, expect, type Page } from '@playwright/test';
import { TestConfig } from '../shared/test-config';
import menuHelper from '../../menuHelper';
const fs = require('fs');

test.use({
  viewport: {
    height: 1080,
    width: 1920,
  },
});

let config: TestConfig = new TestConfig();
let menuItem = 'FormsSettings';
let regex = new RegExp(config.eventName, 'g');

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);
  regex = new RegExp(config.eventName, 'g');

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
  await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
  //await menuHelper.goMenuItem(page, menuItem, config.eventSafeCssName, config.eventId);
});

test.describe('Event Settings Forms', () => {
  test('should set the on-line registration form active', { tag: ['@regression', '@service-fees-and-taxes', '@fees-only', '@taxes-only'] }, async ({ page }) => {
    //await page.waitForSelector('.workspace-container', { state: 'visible' });
    //await page.waitForTimeout(500);
    await page.locator('.pw-form-edit').first().click();
    await page.waitForTimeout(500);
    await page.getByPlaceholder('Form Name...').click();
    await page.getByPlaceholder('Form Name...').fill('Online Registration');
    await page.waitForTimeout(500);
    await page.getByPlaceholder('Form Description...').click();
    await page.getByPlaceholder('Form Description...').fill('Default online registration form');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Inactive' }).click();
    await page.waitForTimeout(500);
    await page.getByText('Active', { exact: true }).click();
    await page.waitForTimeout(500);
    await page.getByPlaceholder('Active Until...').click();
    await page.getByPlaceholder('Active Until...').fill('09/14/2025');
    await page.waitForTimeout(500);
    await page.getByPlaceholder('Active Until...').press('Enter');
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Save' }).click();
    await page.waitForTimeout(500);
    await expect(page.locator('css=.badge.badge-roundless.kt-font-success')).toBeVisible();
    await expect(page.getByText('Until: 09/13/2025')).toBeVisible();
    // await page.getByRole('link', { name: ' Events' }).click();
    await page.locator('.pw-menu-li-name-Events').click();
    await page.waitForTimeout(500);
    await page.locator(config.eventGoButtonLocator).click();
    await page.waitForTimeout(500);
    await expect(page.getByTestId('kt_header_menu_wrapper').getByRole('heading')).toContainText(config.eventName);
    await page.locator('a').filter({ hasText: regex }).hover();
    await page.waitForTimeout(500);
    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
    await page.waitForTimeout(500);
    await expect(page.locator('[name="activeForms"]')).toBeChecked();
    await expect(page.locator('css=.badge.badge-roundless.kt-font-success')).toBeVisible();
    await expect(page.getByText('Until: Sat, Sep 13, 2025 7:00 PM')).toBeVisible();
  });

  test('should save off registration link', { tag: ['@regression', '@service-fees-and-taxes', '@fees-only', '@taxes-only'] }, async ({ page, baseURL }) => {
    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
    await page.waitForTimeout(500);

    let link = '' + (await page.getByRole('link', { name: baseURL }).getAttribute('href'));
    config.registrationLink = link;
    // save off test config
    let data = JSON.stringify(config);
    fs.writeFileSync('test-config.json', data);
  });

  test('should add member search to on-line registration form', { tag: '@create-master' }, async ({ page }) => {
    await menuHelper.buildOpen(page);

    await page.waitForTimeout(500);

    // await expect(page.locator('form-builder')).toContainText('Online Registration');
    await expect(page.locator('.kt-subheader__title')).toContainText('Online Registration');

    await page.getByText('Member Search').scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.getByText('Member Search').dragTo(page.locator('css=.la.la-html5').nth(2));
    await page.waitForTimeout(500);

    // await menuHelper.saveAndWaitForSuccess(page,'.pw-forms-build-save')
    // await page.locator('.pw-btn-forms-builder-manage').click();
    // await page.waitForTimeout(500);
    await menuHelper.buildSaveAndGoToManageForms(page);
    await menuHelper.buildOpen(page);

    await expect(page.locator('registration-step-list')).toContainText('Member Search');
  });

  test('should add demographic items to on-line registration form', { tag: '@create-master' }, async ({ page }) => {
    await menuHelper.buildOpen(page);

    // await expect(page.locator('form-builder')).toContainText('Online Registration');
    await expect(page.locator('.kt-subheader__title')).toContainText('Online Registration');
    await page.waitForTimeout(500);
    await page.getByText('What is your favorite beer').scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.getByText('What is your favorite beer').dragTo(page.locator('form-builder-tool').filter({ hasText: '*Phone' }).locator('span').first());
    await page.waitForTimeout(500);
    await page.getByText('Do you like pretzels with').scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.getByText('Do you like pretzels with').dragTo(page.locator('form-builder-tool').filter({ hasText: '*Phone' }).locator('span').first());
    await page.waitForTimeout(500);
    // await page.getByRole('button', { name: 'Save' }).click();

    await menuHelper.buildSaveAndGoToManageForms(page);
    await menuHelper.buildOpen(page);

    await page.waitForTimeout(500);
    await expect(
      page
        .locator('registration-step-list div')
        .filter({ hasText: /^\*What is your favorite beer style$/ })
        .first(),
    ).toBeVisible();
    await page.waitForTimeout(500);
    await expect(
      page
        .locator('registration-step-list div')
        .filter({ hasText: /^\*Do you like pretzels with your beer$/ })
        .first(),
    ).toBeVisible();
    await page.waitForTimeout(500);
  });

  test('should hide demographic item based on rule on on-line registration form', { tag: '@create-master' }, async ({ page }) => {
    await menuHelper.buildOpen(page);
    // await expect(page.locator('form-builder')).toContainText('Online Registration');
    await expect(page.locator('.kt-subheader__title')).toContainText('Online Registration');
    await page.waitForTimeout(500);
    await page
      .locator('registration-step-list div')
      .filter({ hasText: /^\*Do you like pretzels with your beer$/ })
      .first()
      .click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Add Rule' }).first().click();
    await page.waitForTimeout(500);
    await page
      .locator('div')
      .filter({ hasText: /^DemographicPackageSelectionCountryPromo Code$/ })
      .getByRole('combobox')
      .selectOption('demographic');
    await page.waitForTimeout(500);
    await page
      .locator('div')
      .filter({
        hasText: /^Do you like pretzels with your beerWhat are your favorite HopsWhat is your favorite beer style$/,
      })
      .getByRole('combobox')
      .selectOption('What is your favorite beer style');
    await page.waitForTimeout(500);
    await page
      .locator('div')
      .filter({ hasText: /^PilsnerStoutIPAWheatBelgian$/ })
      .getByRole('combobox')
      .selectOption('Wheat');

    await menuHelper.buildSaveAndGoToManageForms(page);
    await page.waitForTimeout(500);
    await menuHelper.buildOpen(page);

    await page.waitForTimeout(500);
    await page
      .locator('registration-step-list div')
      .filter({ hasText: /^\*Do you like pretzels with your beer$/ })
      .first()
      .click();
    await expect(
      page
        .locator('div')
        .filter({ hasText: /^DemographicPackageSelectionCountryPromo Code$/ })
        .getByRole('combobox')
        .first(),
    ).toHaveValue('demographic');
    await expect(
      page
        .locator('div')
        .filter({ hasText: /^PilsnerStoutIPAWheatBelgian$/ })
        .getByRole('combobox')
        .first(),
    ).toHaveValue('Wheat');
    await menuHelper.buildSaveAndGoToManageForms(page);
    await page.waitForTimeout(500);
  });

  test('should add mobile number field to on-line registration form', { tag: '@create-master' }, async ({ page }) => {
    await menuHelper.buildOpen(page);
    await expect(page.locator('.kt-subheader__title')).toContainText('Online Registration');
    await page.waitForTimeout(500);
    await page.getByText('Mobile Phone').scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.getByText('Mobile Phone').dragTo(page.locator('form-builder-tool').filter({ hasText: '*Phone' }).locator('span').first());
    await page.waitForTimeout(500);

    await menuHelper.buildSaveAndGoToManageForms(page);
    await menuHelper.buildOpen(page);

    await page.waitForTimeout(500);
    await expect(page.locator('registration-step-list div').filter({ hasText: 'Mobile Phone' }).first()).toBeVisible();
  });

  test('should add promocode field to packages step on on-line registration form', { tag: '@create-master' }, async ({ page }) => {
    await menuHelper.buildOpen(page);
    await expect(page.locator('.kt-subheader__title')).toContainText('Online Registration');
    await page.waitForTimeout(500);
    await page.getByTestId('singleFields').getByText('Promo Code').scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page
      .getByTestId('singleFields')
      .getByText('Promo Code')
      .dragTo(
        page
          .locator('div')
          .filter({ hasText: /^\*Choose a Package$/ })
          .nth(2),
      );
    await page.waitForTimeout(500);

    await menuHelper.buildSaveAndGoToManageForms(page);
    await page.waitForTimeout(500);
    await menuHelper.buildOpen(page);

    await expect(page.locator('registration-step-list')).toContainText('Promo Code');
  });

  test('should patch create attendee form from online form', { tag: '@create-master' }, async ({ page }) => {
    await page.getByRole('heading', { name: 'Create Attendee Create' }).getByRole('button').click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Manage ' }).click();
    await page.getByText('Patch From').click();
    await page.getByRole('heading', { name: 'Patch Online Registration' }).getByRole('button').click();
    await page.getByRole('button', { name: 'Yes' }).click();
    await page.locator('#kt_wrapper').getByText('Save').click();
    await page.waitForTimeout(500);
    await menuHelper.buildOpen(page, 1);
    await page.waitForTimeout(500);
    await expect(
      page
        .locator('registration-step-list div')
        .filter({ hasText: /^\*What is your favorite beer style$/ })
        .first(),
    ).toBeVisible();
    await expect(
      page
        .locator('registration-step-list div')
        .filter({ hasText: /^\*Do you like pretzels with your beer$/ })
        .first(),
    ).toBeVisible();
    await page
      .locator('registration-step-list div')
      .filter({ hasText: /^\*Do you like pretzels with your beer$/ })
      .first()
      .click();
    await expect(
      page
        .locator('div')
        .filter({ hasText: /^DemographicPackageSelectionCountryPromo Code$/ })
        .getByRole('combobox')
        .first(),
    ).toHaveValue('demographic');
    await expect(
      page
        .locator('div')
        .filter({ hasText: /^PilsnerStoutIPAWheatBelgian$/ })
        .getByRole('combobox')
        .first(),
    ).toHaveValue('Wheat');
    await expect(page.locator('registration-step-list div').filter({ hasText: 'Mobile Phone' }).first()).toBeVisible();
    await expect(page.locator('registration-step-list')).toContainText('Promo Code');
  });

  test('should add exhibitor package to exhibitor form', { tag: '@create-master' }, async ({ page }) => {
    await menuHelper.buildOpen(page, 3);

    await expect(page.locator('form-builder')).toContainText('Create Exhibitor');
    await page.waitForTimeout(500);
    await page.locator('registration-step-list').getByText('*Choose a Package').click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: '' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: '' }).first().click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: '' }).first().click();
    await page.waitForTimeout(500);

    await menuHelper.buildSaveAndGoToManageForms(page);
    await menuHelper.buildOpen(page, 3);

    await page.waitForTimeout(500);
    await expect(page.locator('registration-step-list')).toContainText('Exhibitor');
  });

  test('should add promocode field to packages step on exhibitor form', { tag: '@create-master' }, async ({ page }) => {
    await menuHelper.buildOpen(page, 3);

    await page.waitForTimeout(500);
    await expect(page.locator('form-builder')).toContainText('Create Exhibitor');
    await page.getByTestId('singleFields').getByText('Promo Code').scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page
      .getByTestId('singleFields')
      .getByText('Promo Code')
      .dragTo(
        page
          .locator('div')
          .filter({ hasText: /^\*Choose a Package$/ })
          .nth(2),
      );

    await page.waitForTimeout(500);
    await menuHelper.buildSaveAndGoToManageForms(page);
    await menuHelper.buildOpen(page, 3);

    await page.waitForTimeout(500);
    await expect(page.locator('registration-step-list')).toContainText('Promo Code');
  });

  test('should change attendee portal page', { tag: '@create-master' }, async ({ page }) => {
    await menuHelper.buildOpen(page, 2);
    await page.waitForTimeout(500);
    await expect(page.locator('form-builder')).toContainText('Attendee Portal');
    await page.getByText('*Email').click();
    await page.locator('label').filter({ hasText: 'required' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'pattern' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'email Unique Per Event' }).locator('span').click();
    await page.getByRole('button', { name: ' Disabled' }).click();
    await page.locator('form-builder-tool').filter({ hasText: 'Your email address is' }).dragTo(page.getByTestId('singleFields').getByText('Promo Code'));
    await page.locator('form-builder-tool').filter({ hasText: '*First Name' }).dragTo(page.getByTestId('singleFields').getByText('Promo Code'));
    await page.getByText('Last Name', { exact: true }).dragTo(page.getByTestId('singleFields').getByText('Promo Code'));
    await page.getByText('Company Name').dragTo(page.getByTestId('singleFields').getByText('Promo Code'));
    await page.getByText('*Title').dragTo(page.getByTestId('singleFields').getByText('Promo Code'));
    await page.getByText('Address', { exact: true }).dragTo(page.getByTestId('singleFields').getByText('Promo Code'));
    await page.getByText('Contact Information Summary').scrollIntoViewIfNeeded();
    await page.getByText('Contact Information Summary').dragTo(page.locator('form-builder-tool').filter({ hasText: '*Phone' }).locator('span').first());
    await page.getByText('Group Invitation URL').scrollIntoViewIfNeeded();
    await page.getByText('Group Invitation URL').dragTo(page.locator('form-builder-tool').filter({ hasText: '*Phone' }).locator('span').first());
    await page.getByText('Documents Summary').scrollIntoViewIfNeeded();
    await page.getByText('Documents Summary').dragTo(page.locator('form-builder-tool').filter({ hasText: '*Phone' }).locator('span').first());
    await page.getByText('Phone', { exact: true }).dragTo(page.getByTestId('singleFields').getByText('Promo Code'));
    await page.getByRole('button', { name: ' Add Step' }).click();
    await page.getByRole('heading', { name: '', exact: true }).getByRole('button').click();
    await page.getByPlaceholder('Step Name (or leave blank)').click();
    await page.getByPlaceholder('Step Name (or leave blank)').fill('Demographics');
    await page.getByRole('heading', { name: 'Step Name (or leave blank) ' }).getByRole('button').click();
    await page.getByRole('button', { name: '' }).nth(2).click();
    await page.getByText('Selection(s) Summary').scrollIntoViewIfNeeded();
    await page.getByText('Selection(s) Summary').dragTo(page.locator('div:nth-child(3) > registration-step > .kt-portlet > .kt-portlet__body > .selected-tools'));
    await page.getByText('Package(s) Summary').scrollIntoViewIfNeeded();
    await page.getByText('Package(s) Summary').dragTo(page.locator('form-builder-tool').filter({ hasText: 'Selection(s) Summary' }).locator('span').first());
    await page.getByText('Demographic Answer Summary').scrollIntoViewIfNeeded();
    await page.getByText('Demographic Answer Summary').dragTo(page.locator('form-builder-tool').filter({ hasText: 'Package(s) Summary' }).locator('span').first());

    await menuHelper.buildSaveAndGoToManageForms(page);
    await menuHelper.buildOpen(page, 2);

    await page.waitForTimeout(500);
    await expect(page.locator('registration-step-list')).toContainText('Contact Information Summary');
    await expect(page.locator('registration-step-list')).toContainText('Demographic Answer Summary');
    await expect(page.locator('registration-step-list')).toContainText('Package(s) Summary');
    await expect(page.locator('registration-step-list')).toContainText('Selection(s) Summary');
    await expect(page.locator('registration-step-list')).toContainText('Group Invitation URL');
    await expect(page.locator('registration-step-list')).toContainText('Documents Summary');
  });
});
