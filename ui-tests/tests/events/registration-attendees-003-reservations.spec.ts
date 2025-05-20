import { test, expect, type Page } from '@playwright/test';
import { TestConfig } from '../shared/test-config';
import path from 'node:path';
import menuHelper from '../../menuHelper';
const fs = require('fs');

test.use({
  viewport: {
    height: 1080,
    width: 1920,
  },
});

let config: TestConfig = new TestConfig();
let regex = new RegExp(config.eventName, 'g');
let menuItem = 'Attendees';

let apiContext: any;

test.beforeAll(async ({ playwright }) => {
  apiContext = await playwright.request.newContext({
    // All requests we send go to this API endpoint.
    baseURL: 'http://crismtp4dev.customreg.net',
    extraHTTPHeaders: {
      // We set this header per GitHub guidelines.
      Accept: 'application/json',
      // Add authorization token to all requests.
      // Assuming personal access token available in the environment.
      Authorization: `Basic Y3JpdW5pdHRlc3Q6YjlJbmdvJF0=`,
    },
  });
});

test.afterAll(async ({}) => {
  // Dispose all responses.
  await apiContext.dispose();
});

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);
  //console.log(config);

  regex = new RegExp(config.eventName, 'g');

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
  await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
});

test.describe('Attendee Registration', { tag: '@reservations' }, () => {
  test('Should create a group based on selections', async ({ page }) => {
    await page.goto(config.registrationLink);
    await page.locator('#email').click();
    await page.locator('#email').fill('test214@customreg.com');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.locator('#first-name').click();
    await page.locator('#first-name').fill('Test');
    await page.locator('#last-name').click();
    await page.locator('#last-name').fill('Attendee 214');
    await page.locator('#company-name').click();
    await page.locator('#company-name').fill('Many Widgets We Have');
    await page.locator('#title').click();
    await page.locator('#title').fill('Attendee');
    await page.locator('app-address-input').getByRole('textbox').first().click();
    await page.locator('app-address-input').getByRole('textbox').first().fill('123 Any Street');
    await page.locator('app-address-input').getByRole('textbox').nth(2).click();
    await page.locator('app-address-input').getByRole('textbox').nth(2).fill('Flower Mound');
    await page.getByRole('combobox').first().selectOption('Texas');
    await page.locator('app-address-input').getByRole('textbox').nth(3).click();
    await page.locator('app-address-input').getByRole('textbox').nth(3).fill('75028');
    await page.locator('form-field').filter({ hasText: '* Phone' }).getByPlaceholder('(201) 555-').click();
    await page.keyboard.type('2145551312');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.getByRole('row', { name: 'Full Conference', exact: false }).locator('span').click();
    await page.locator('[formcontrolname="quantity"]').selectOption('5');
    await expect(page.locator('app-shopping-cart')).toContainText('Full Conference');
    await expect(page.locator('app-shopping-cart')).toContainText('$250.00');
    await page.getByRole('button', { name: 'Checkout ' }).click();
    await page.getByRole('button', { name: ' Pay' }).click();
    await page.getByRole('button', { name: ' Confirm Billing Address' }).click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').fill('4111 1111 1111 1111');
    await page.getByPlaceholder('MM ').click();
    await page.getByPlaceholder('MM ').fill('06');
    await page.getByPlaceholder(' YY').click();
    await page.getByPlaceholder(' YY').fill('27');
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').click();
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').fill('123');
    await page.getByRole('button', { name: 'Pay Now' }).click();
    await expect(page.locator('#confirmation-page')).toContainText('Thanks for Registering!');
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
    await expect(page.getByRole('cell', { name: 'TBD' })).toHaveCount(8);
    await page.getByRole('cell', { name: 'Attendee 214' }).click();
    await expect(page.locator('app-group-details')).toContainText('Group Registration');
    await page.locator('.kt-portlet__head-group > .btn').first().click();
    await expect(page.locator('app-group-details')).toContainText('TBD TBD Paid In Full');
    await expect(page.locator('app-group-details')).toContainText('Test Attendee 214 Paid In Full');
    await expect(page.locator('input[name="emailAddress"]')).toHaveValue('test214@customreg.com');
    await expect(page.getByRole('link', { name: 'Group Invite Url ' })).toBeVisible();
    await expect(page.locator('app-group-details')).toContainText('CC Purchase');
    await expect(page.locator('app-group-details')).toContainText('$250.00');
    await expect(page.locator('app-group-details')).toContainText('Total Paid: $250.00');
    await expect(page.locator('app-group-details')).toContainText('Paid In Full');
    await expect(page.getByRole('cell', { name: 'Many Widgets We Have' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'TBD' })).toHaveCount(4);
    await expect(page.getByRole('cell', { name: 'Many Widgets We Have' })).toHaveCount(3);
  });

  test('Should send group registration receipt email', async ({ page }) => {
    // get list of latest emails
    const newEmailList = await apiContext.get('/api/Messages?mailboxName=Default&sortColumn=receivedDate&sortIsDescending=true&page=1&pageSize=5');
    expect(newEmailList.ok()).toBeTruthy();
    let newEmails = await newEmailList.json();
    // find email for registrant
    let actualEmailSummary = newEmails.results.find((x: { deliveredTo: string; subject: string }) => x.deliveredTo === 'test214@customreg.com' && x.subject.includes('Group Registration Receipt'));
    await expect(actualEmailSummary).not.toBeNull();
    // get email details
    const emailDetails = await apiContext.get('/api/Messages/' + actualEmailSummary.id);
    expect(emailDetails.ok()).toBeTruthy();
    let actualDetails = await emailDetails.json();
    // find smtp header and check email type
    let smtpHeader = actualDetails.headers.find((x: { name: string }) => x.name === 'X-SMTPAPI');
    expect(smtpHeader).not.toBeNull();
    expect(smtpHeader.value.includes('GroupRegistrationReceiptEmail')).toBeTruthy();
    // get email content
    const email = await apiContext.get('/api/Messages/' + actualEmailSummary.id + '/html');
    expect(email.ok()).toBeTruthy();
    let emailContent = await email.json();
    // check values sent in email
    await expect(emailContent.includes('TBD TBD')).toBeTruthy();
    await expect(emailContent.includes('Test Attendee 214')).toBeTruthy();
    await expect(emailContent.includes('250.00')).toBeTruthy();
    await expect(emailContent.includes("Charged Test Attendee 214's visa card ending in 1111")).toBeTruthy();
  });

  test('should assign reservation', async ({ page }) => {
    await page.getByRole('link', { name: ' Attendees' }).click();
    await page.getByRole('cell', { name: 'Attendee 214' }).click();
    const page1Promise = page.waitForEvent('popup');
    await page.getByRole('link', { name: 'Attendee Portal ' }).click();
    const page1 = await page1Promise;
    await page1.getByRole('button', { name: 'Next Step' }).click();
    await expect(page1.locator('group-invite')).toContainText('TBD TBD Attendee');

    await page1.getByRole('button', { name: 'Assign Registration' }).first().click();
    await page1.getByTestId('firstNameInput').click();
    await page1.getByTestId('firstNameInput').fill('Test');
    await page1.getByTestId('lastNameInput').click();
    await page1.getByTestId('lastNameInput').fill('Attendee 215');
    await page1.getByTestId('emailAddressInput').click();
    await page1.getByTestId('emailAddressInput').fill('test215@customreg.com');
    await page1.getByRole('button', { name: ' Assign Registration' }).click();

    await expect(page1.locator('#swal2-content')).toContainText('The registration has been assigned');
    await page1.getByRole('button', { name: 'Ok' }).click();
    await page1.getByRole('button', { name: 'Next Step' }).click();
    await page1.getByRole('button', { name: 'Next Step' }).click();
    await page1.getByRole('button', { name: 'Save' }).click();
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
    await page.getByRole('cell', { name: 'Attendee 215' }).click();
    await expect(page.locator('.details-section')).toContainText('test215@customreg.com');
  });

  test('should not assign reservation if first name not populated', async ({ page }) => {
    await page.getByRole('link', { name: ' Attendees' }).click();
    await page.getByRole('cell', { name: 'Attendee 214' }).click();
    const page1Promise = page.waitForEvent('popup');
    await page.getByRole('link', { name: 'Attendee Portal ' }).click();
    const page1 = await page1Promise;
    await page1.getByRole('button', { name: 'Next Step' }).click();
    await expect(page1.locator('group-invite')).toContainText('TBD TBD Attendee');

    await page1.getByRole('button', { name: 'Assign Registration' }).first().click();
    await page1.getByTestId('lastNameInput').click();
    await page1.getByTestId('lastNameInput').fill('Attendee 215');
    await page1.getByTestId('emailAddressInput').click();
    await page1.getByTestId('emailAddressInput').fill('test215@customreg.com');
    await expect(page1.getByTestId('step-2').locator('form')).toContainText('First Name is Required');
    // await expect(page1.getByRole('button', { name: ' Assign Registration' })).toBeDisabled();
  });

  test('should not assign reservation if last name not populated', async ({ page }) => {
    await page.getByRole('link', { name: ' Attendees' }).click();
    await page.getByRole('cell', { name: 'Attendee 214' }).click();
    const page1Promise = page.waitForEvent('popup');
    await page.getByRole('link', { name: 'Attendee Portal ' }).click();
    const page1 = await page1Promise;
    await page1.getByRole('button', { name: 'Next Step' }).click();
    await expect(page1.locator('group-invite')).toContainText('TBD TBD Attendee');

    await page1.getByRole('button', { name: 'Assign Registration' }).first().click();
    await page1.getByTestId('firstNameInput').click();
    await page1.getByTestId('firstNameInput').fill('Attendee 215');
    await page1.getByTestId('emailAddressInput').click();
    await page1.getByTestId('emailAddressInput').fill('test215@customreg.com');
    await expect(page1.getByTestId('step-2').locator('form')).toContainText('Last Name is Required');
    // await expect(page1.getByRole('button', { name: ' Assign Registration' })).toBeDisabled();
  });

  test('should not assign reservation if email address not populated', async ({ page }) => {
    await page.getByRole('link', { name: ' Attendees' }).click();
    await page.getByRole('cell', { name: 'Attendee 214' }).click();
    const page1Promise = page.waitForEvent('popup');
    await page.getByRole('link', { name: 'Attendee Portal ' }).click();
    const page1 = await page1Promise;
    await page1.getByRole('button', { name: 'Next Step' }).click();
    await expect(page1.locator('group-invite')).toContainText('TBD TBD Attendee');

    await page1.getByRole('button', { name: 'Assign Registration' }).first().click();
    await page1.getByTestId('firstNameInput').click();
    await page1.getByTestId('firstNameInput').fill('Test');
    await page1.getByTestId('lastNameInput').click();
    await page1.getByTestId('lastNameInput').fill('Attendee 215');
    await expect(page1.getByTestId('step-2').locator('form')).toContainText('Email Address is Required');
    // await expect(page1.getByRole('button', { name: ' Assign Registration' })).toBeDisabled();
  });

  test('Should send registration confirmation email to reservation assignee', async ({ page }) => {
    // get list of latest emails
    const newEmailList = await apiContext.get('/api/Messages?mailboxName=Default&sortColumn=receivedDate&sortIsDescending=true&page=1&pageSize=5');
    expect(newEmailList.ok()).toBeTruthy();
    let newEmails = await newEmailList.json();
    // find email for registrant
    let actualEmailSummary = newEmails.results.find((x: { deliveredTo: string }) => x.deliveredTo === 'test215@customreg.com');
    await expect(actualEmailSummary).not.toBeNull();
    await expect(actualEmailSummary.subject.includes('Registration Confirmation')).toBeTruthy();
    // get email details
    const emailDetails = await apiContext.get('/api/Messages/' + actualEmailSummary.id);
    expect(emailDetails.ok()).toBeTruthy();
    let actualDetails = await emailDetails.json();
    // find smtp header and check email type
    let smtpHeader = actualDetails.headers.find((x: { name: string }) => x.name === 'X-SMTPAPI');
    expect(smtpHeader).not.toBeNull();
    expect(smtpHeader.value.includes('RegistrantConfirmationEmail')).toBeTruthy();
    // get email content
    const email = await apiContext.get('/api/Messages/' + actualEmailSummary.id + '/html');
    expect(email.ok()).toBeTruthy();
    let emailContent = await email.json();
    // check values sent in email
    await expect(emailContent.includes('Full Conference')).toBeTruthy();
    await expect(emailContent.includes('$50.00')).toBeTruthy();
    await expect(emailContent.includes('Group Payment - Group Registration Payment Allocation')).toBeTruthy();
  });

  test('Should set multi-registration discounts for discount test', async ({ page }) => {
    await page.getByRole('link', { name: ' Event Settings ' }).click();
    await page.getByRole('link', { name: ' General Settings' }).click();
    await page.locator('label').filter({ hasText: 'Multi Reg Enabled' }).locator('span').click();
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-discount-number').click();
    await page.locator('.pw-multi-reg-discount-number').fill('10');
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-discount-0').first().click();
    await page.locator('.pw-multi-reg-discount-0').first().fill('4');
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-discount-1').click();
    await page.locator('.pw-multi-reg-discount-1').fill('8');
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-discount-2').click();
    await page.locator('.pw-multi-reg-discount-2').fill('12');
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-discount-3').first().click();
    await page.locator('.pw-multi-reg-discount-3').first().fill('16');
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-discount-4').click();
    await page.locator('.pw-multi-reg-discount-4').fill('20');
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-discount-5').click();
    await page.locator('.pw-multi-reg-discount-5').fill('24');
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-discount-6').first().click();
    await page.locator('.pw-multi-reg-discount-6').first().fill('28');
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-discount-7').click();
    await page.locator('.pw-multi-reg-discount-7').fill('32');
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-discount-8').click();
    await page.locator('.pw-multi-reg-discount-8').fill('36');
    await page.waitForTimeout(1000);
    await page.locator('.pw-multi-reg-save').click();
    await page.waitForTimeout(1000);

    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).waitFor();
    await page.locator('a').filter({ hasText: 'Dashboard' }).nth(1).click();
    await page.waitForTimeout(1000);
    await page.getByRole('link', { name: ' Event Settings ' }).click();
    await page.getByRole('link', { name: ' General Settings' }).click();
    await page.waitForTimeout(1000);
    await expect(page.locator('label').filter({ hasText: 'Multi Reg Enabled' }).locator('span')).toBeChecked();
    await expect(page.locator('.pw-multi-reg-discount-number')).toHaveValue('10');
    await expect(page.locator('.pw-multi-reg-discount-0')).toHaveValue('4');
    await expect(page.locator('.pw-multi-reg-discount-1')).toHaveValue('8');
    await expect(page.locator('.pw-multi-reg-discount-2')).toHaveValue('12');
    await expect(page.locator('.pw-multi-reg-discount-3')).toHaveValue('16');
    await expect(page.locator('.pw-multi-reg-discount-4')).toHaveValue('20');
    await expect(page.locator('.pw-multi-reg-discount-5')).toHaveValue('24');
    await expect(page.locator('.pw-multi-reg-discount-6')).toHaveValue('28');
    await expect(page.locator('.pw-multi-reg-discount-7')).toHaveValue('32');
    await expect(page.locator('.pw-multi-reg-discount-8')).toHaveValue('36');
  });

  test('register 3 attendee group', async ({ page }) => {
    await page.goto(config.registrationLink);
    await page.locator('#email').click();
    await page.locator('#email').fill('test230@customreg.com');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.locator('#first-name').click();
    await page.locator('#first-name').fill('TestGroup');
    await page.locator('#last-name').click();
    await page.locator('#last-name').fill('230');
    await page.locator('#company-name').click();
    await page.locator('#company-name').fill('Groups Are Cool');
    await page.locator('#title').click();
    await page.locator('#title').fill('Attendee');
    await page.locator('app-address-input').getByRole('textbox').first().click();
    await page.locator('app-address-input').getByRole('textbox').first().fill('123 Any Street');
    await page.locator('app-address-input').getByRole('textbox').nth(2).click();
    await page.locator('app-address-input').getByRole('textbox').nth(2).fill('Flower Mound');
    await page.getByRole('combobox').first().selectOption('Texas');
    await page.locator('app-address-input').getByRole('textbox').nth(3).click();
    await page.locator('app-address-input').getByRole('textbox').nth(3).fill('75028');
    await page.locator('demographics-dropdown').getByRole('combobox').selectOption('Wheat');
    await page.locator('form-field').filter({ hasText: '* Phone' }).getByPlaceholder('(201) 555-').click();
    await page.keyboard.type('2145551314');
    await page.locator('form-field').filter({ hasText: 'Mobile Phone' }).getByPlaceholder('(201) 555-').click();
    await page.keyboard.type('2145551414');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.getByRole('row', { name: 'Full Conference $' }).locator('span').click();
    await page.waitForTimeout(1000);
    await page.getByRole('combobox').selectOption('3');
    await expect(page.locator('app-shopping-cart')).toContainText('Full Conference');
    await expect(page.locator('app-shopping-cart')).toContainText('$150.00');
    await page.getByRole('button', { name: 'Checkout ' }).click();
    await expect(page.getByRole('cell', { name: '$50.00' })).toBeVisible();
    await expect(page.getByRole('cell', { name: '3' })).toBeVisible();
    await expect(page.getByRole('cell', { name: '$150.00' })).toBeVisible();
    await expect(page.getByTestId('summary-screen')).toContainText('$150.00');
    await expect(page.getByTestId('summary-screen')).toContainText('-$12.00');
    await expect(page.getByTestId('summary-screen')).toContainText('$138.00');
    await page.getByRole('button', { name: ' Pay' }).click();
    await page.getByRole('button', { name: ' Confirm Billing Address' }).click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').fill('4111 1111 1111 1111');
    await page.getByPlaceholder('MM ').click();
    await page.getByPlaceholder('MM ').fill('06');
    await page.getByPlaceholder(' YY').click();
    await page.getByPlaceholder(' YY').fill('27');
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').click();
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').fill('123');
    await page.getByRole('button', { name: 'Pay Now' }).click();
    await expect(page.locator('#confirmation-page')).toContainText('Thanks for Registering!');
    //await page.getByRole('button', { name: 'Register without Payment' }).click();
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
    await page.getByRole('cell', { name: 'TestGroup', exact: true }).click();
    // Verify attendee and TBD guests were added
    await expect(page.getByRole('cell', { name: 'TestGroup', exact: true })).toBeVisible();
    await expect(page.getByRole('cell', { name: '230' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Groups Are Cool', exact: true }).first()).toBeVisible();
    //await expect(page.getByRole('cell', { name: 'TBD' })).toHaveCount(4);
    await expect(page.getByRole('cell', { name: 'Groups Are Cool', exact: true })).toHaveCount(3);

    await page.getByRole('cell', { name: 'TestGroup', exact: true }).click();
    await expect(page.getByRole('cell', { name: ' $' })).toBeVisible();
    await expect(page.locator('registrant-manage-products')).toContainText('Grand Total: $46.00');
    await expect(page.locator('registrant-details')).toContainText('test230@customreg.com');
    await page.getByRole('cell', { name: 'Groups Are Cool' }).first().click();
    await expect(page.locator('address')).toContainText('123 Any Street Flower Mound Texas 75028 United States');
    await page.getByRole('cell', { name: ' $' }).click();
    await expect(page.locator('registrant-manage-products').first()).toContainText('$46.00');
    await expect(page.locator('registrant-manage-products').first()).toContainText('Grand Total: $46.00');
  });

  test('register 5 attendee group', async ({ page }) => {
    await page.goto(config.registrationLink);
    await page.locator('#email').click();
    await page.locator('#email').fill('test231@customreg.com');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.locator('#first-name').click();
    await page.locator('#first-name').fill('TestGroup 1');
    await page.locator('#last-name').click();
    await page.locator('#last-name').fill('231');
    await page.locator('#company-name').click();
    await page.locator('#company-name').fill('Groups Are Cool 1');
    await page.locator('#title').click();
    await page.locator('#title').fill('Attendee');
    await page.locator('app-address-input').getByRole('textbox').first().click();
    await page.locator('app-address-input').getByRole('textbox').first().fill('123 Any Street');
    await page.locator('app-address-input').getByRole('textbox').nth(2).click();
    await page.locator('app-address-input').getByRole('textbox').nth(2).fill('Flower Mound');
    await page.getByRole('combobox').first().selectOption('Texas');
    await page.locator('app-address-input').getByRole('textbox').nth(3).click();
    await page.locator('app-address-input').getByRole('textbox').nth(3).fill('75028');
    await page.locator('demographics-dropdown').getByRole('combobox').selectOption('Wheat');
    await page.locator('form-field').filter({ hasText: '* Phone' }).getByPlaceholder('(201) 555-').click();
    await page.keyboard.type('2145551314');
    await page.locator('form-field').filter({ hasText: 'Mobile Phone' }).getByPlaceholder('(201) 555-').click();
    await page.keyboard.type('2145551414');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.getByRole('row', { name: 'Full Conference $' }).locator('span').click();
    await page.waitForTimeout(1000);
    await page.getByRole('combobox').selectOption('5');
    await expect(page.locator('app-shopping-cart')).toContainText('Full Conference');
    await expect(page.locator('app-shopping-cart')).toContainText('$250.00');
    await page.getByRole('button', { name: 'Checkout ' }).click();
    await expect(page.getByRole('cell', { name: '$50.00' })).toBeVisible();
    await expect(page.getByRole('cell', { name: '$250.00' })).toBeVisible();
    await expect(page.getByTestId('summary-screen')).toContainText('$250.00');
    await expect(page.getByTestId('summary-screen')).toContainText('-$40.00');
    await expect(page.getByTestId('summary-screen')).toContainText('$210.00');
    await page.getByRole('button', { name: ' Pay' }).click();
    await page.getByRole('button', { name: ' Confirm Billing Address' }).click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').fill('4111 1111 1111 1111');
    await page.getByPlaceholder('MM ').click();
    await page.getByPlaceholder('MM ').fill('06');
    await page.getByPlaceholder(' YY').click();
    await page.getByPlaceholder(' YY').fill('27');
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').click();
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').fill('123');
    await page.getByRole('button', { name: 'Pay Now' }).click();
    await expect(page.locator('#confirmation-page')).toContainText('Thanks for Registering!');
    //await page.getByRole('button', { name: 'Register without Payment' }).click();
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
    await page.getByRole('cell', { name: 'TestGroup 1' }).click();
    // Verify attendee and TBD guests were added
    await expect(page.getByRole('cell', { name: 'TestGroup 1' })).toBeVisible();
    await expect(page.getByRole('cell', { name: '231' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Groups Are Cool 1' }).first()).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Groups Are Cool 1' })).toHaveCount(5);

    await page.getByRole('cell', { name: 'TestGroup 1' }).click();
    await expect(page.getByRole('cell', { name: ' $' })).toBeVisible();
    await expect(page.locator('registrant-manage-products')).toContainText('Grand Total: $42.00');
    await expect(page.locator('registrant-details')).toContainText('test231@customreg.com');
    await page.getByRole('cell', { name: 'Groups Are Cool 1' }).first().click();
    await expect(page.locator('address')).toContainText('123 Any Street Flower Mound Texas 75028 United States');
    await page.getByRole('cell', { name: ' $' }).click();
    await expect(page.locator('registrant-manage-products').first()).toContainText('$42.00');
    await expect(page.locator('registrant-manage-products').first()).toContainText('Grand Total: $42.00');
  });

  test('register 9 attendee group', async ({ page }) => {
    await page.goto(config.registrationLink);
    await page.locator('#email').click();
    await page.locator('#email').fill('test232@customreg.com');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.locator('#first-name').click();
    await page.locator('#first-name').fill('TestGroup 2');
    await page.locator('#last-name').click();
    await page.locator('#last-name').fill('232');
    await page.locator('#company-name').click();
    await page.locator('#company-name').fill('Groups Are Cool 2');
    await page.locator('#title').click();
    await page.locator('#title').fill('Attendee');
    await page.locator('app-address-input').getByRole('textbox').first().click();
    await page.locator('app-address-input').getByRole('textbox').first().fill('123 Any Street');
    await page.locator('app-address-input').getByRole('textbox').nth(2).click();
    await page.locator('app-address-input').getByRole('textbox').nth(2).fill('Flower Mound');
    await page.getByRole('combobox').first().selectOption('Texas');
    await page.locator('app-address-input').getByRole('textbox').nth(3).click();
    await page.locator('app-address-input').getByRole('textbox').nth(3).fill('75028');
    await page.locator('demographics-dropdown').getByRole('combobox').selectOption('Wheat');
    await page.locator('form-field').filter({ hasText: '* Phone' }).getByPlaceholder('(201) 555-').click();
    await page.keyboard.type('2145551314');
    await page.locator('form-field').filter({ hasText: 'Mobile Phone' }).getByPlaceholder('(201) 555-').click();
    await page.keyboard.type('2145551414');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.getByRole('row', { name: 'Full Conference $' }).locator('span').click();
    await page.waitForTimeout(1000);
    await page.getByRole('combobox').selectOption('9');
    await expect(page.locator('app-shopping-cart')).toContainText('Full Conference');
    await expect(page.locator('app-shopping-cart')).toContainText('$450.00');
    await page.getByRole('button', { name: 'Checkout ' }).click();
    await expect(page.getByRole('cell', { name: '$50.00' })).toBeVisible();
    await expect(page.getByRole('cell', { name: '$450.00' })).toBeVisible();
    await expect(page.getByTestId('summary-screen')).toContainText('$450.00');
    await expect(page.getByTestId('summary-screen')).toContainText('-$144.00');
    await expect(page.getByTestId('summary-screen')).toContainText('$306.00');
    await page.getByRole('button', { name: ' Pay' }).click();
    await page.getByRole('button', { name: ' Confirm Billing Address' }).click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').fill('4111 1111 1111 1111');
    await page.getByPlaceholder('MM ').click();
    await page.getByPlaceholder('MM ').fill('06');
    await page.getByPlaceholder(' YY').click();
    await page.getByPlaceholder(' YY').fill('27');
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').click();
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').fill('123');
    await page.getByRole('button', { name: 'Pay Now' }).click();
    await expect(page.locator('#confirmation-page')).toContainText('Thanks for Registering!');
    //await page.getByRole('button', { name: 'Register without Payment' }).click();
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
    await page.getByRole('cell', { name: 'TestGroup 2' }).click();
    // Verify attendee and TBD guests were added
    await expect(page.getByRole('cell', { name: 'TestGroup 2' })).toBeVisible();
    await expect(page.getByRole('cell', { name: '232' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Groups Are Cool 2' }).first()).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Groups Are Cool 2' })).toHaveCount(9);

    await page.getByRole('cell', { name: 'TestGroup 2' }).click();
    await expect(page.getByRole('cell', { name: ' $' })).toBeVisible();
    await expect(page.locator('registrant-manage-products')).toContainText('Grand Total: $34.00');
    await expect(page.locator('registrant-details')).toContainText('test232@customreg.com');
    await page.getByRole('cell', { name: 'Groups Are Cool 2' }).first().click();
    await expect(page.locator('address')).toContainText('123 Any Street Flower Mound Texas 75028 United States');
    await page.getByRole('cell', { name: ' $' }).click();
    await expect(page.locator('registrant-manage-products').first()).toContainText('$34.00');
    await expect(page.locator('registrant-manage-products').first()).toContainText('Grand Total: $34.00');
  });
});
