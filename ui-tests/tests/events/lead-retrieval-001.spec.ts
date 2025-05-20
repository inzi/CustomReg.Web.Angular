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
let leadrContext: any;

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

  leadrContext = await playwright.request.newContext({
    // All requests we send go to this API endpoint.
    baseURL: 'https://customreg-leader-qa-gnajdbedg6gtc9gf.southcentralus-01.azurewebsites.net',
    extraHTTPHeaders: {
      // We set this header per GitHub guidelines.
      Accept: 'application/json',
      // Add api token to all requests.
      'X-API-Key': 'YWU4Mzk2YjAtM2U1ZC00Y2FlLWE2YzQtYjM5Y2JmMzEyMGQz',
    },
  });
});

test.afterAll(async ({}) => {
  // Dispose all responses.
  await apiContext.dispose();
  await leadrContext.dispose();
});

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);
  //console.log(config);

  regex = new RegExp(config.eventName, 'g');

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
  await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
});

test.describe('Lead Retrieval', { tag: '@LeadRetrieval' }, () => {
  test('set tenant and parent event id', async ({ page }) => {
    // Set tenant id to 17 and parent event id to 123
    await page.getByRole('link', { name: ' Event Settings ' }).click();
    await page.getByRole('link', { name: ' General Settings' }).click();
    await page.locator('input[name="parentTenantId"]').click();
    await page.locator('input[name="parentTenantId"]').fill('17');
    await page.locator('input[name="parentEventId"]').click();
    await page.locator('input[name="parentEventId"]').fill('123');
    await page.locator('input[name="parentTenantId"]').click();
    await expect(page.getByText('Successfully saved.')).toBeVisible();
    await page.waitForTimeout(1000);
  });

  test('set integration show group name', async ({ page }) => {
    // Go to integration settings and put something into integration show group name
    await page.getByRole('link', { name: ' Event Settings ' }).click();
    await page.getByRole('link', { name: ' Integration Settings' }).click();
    await page.getByTestId('integrationShowGroupName').click();
    await page.getByTestId('integrationShowGroupName').fill('UTXX');
    await page.getByRole('button', { name: ' Save' }).click();
    // Verify that the integration show group name is saved
    await page.reload();
    await expect(page.getByTestId('integrationShowGroupName')).toHaveValue('UTXX');
  });

  test('add attendee that purchases a breakfast license pack', async ({ page }) => {
    // Add attendee using url via online registration that purchases a license pack
    await page.goto(config.registrationLink);
    await page.getByTestId('email').click();
    await page.getByTestId('email').fill('licensepack1@test.com');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.getByTestId('first-name').click();
    await page.getByTestId('first-name').fill('License1');
    await page.getByTestId('last-name').click();
    await page.getByTestId('last-name').fill('Pack1');
    await page.getByTestId('company-name').click();
    await page.getByTestId('company-name').fill('License Pack 1 Company');
    await page.getByTestId('title').click();
    await page.getByTestId('title').fill('LP1');
    await page.locator('[data-testid="address-input-component-line1"]').click();
    await page.locator('[data-testid="address-input-component-line1"]').fill('6442 Some Rd.');
    await page.locator('[data-testid="address-input-component-city"]').click();
    await page.locator('[data-testid="address-input-component-city"]').fill('Dallas');
    await page.locator('[data-testid="address-input-component-administrative-division"]').selectOption('Texas');
    await page.locator('[data-testid="address-input-component-postal-code"]').click();
    await page.locator('[data-testid="address-input-component-postal-code"]').fill('75036');
    await page.locator('demographics-dropdown').getByRole('combobox').selectOption('Pilsner');
    await page.locator('label').filter({ hasText: 'Yes' }).locator('span').click();
    await page.waitForTimeout(1000);
    await page.locator('form-field').filter({ hasText: '* Phone' }).getByPlaceholder('(201) 555-').click();
    await page.keyboard.type('2145571314');
    await page.locator('form-field').filter({ hasText: 'Mobile Phone' }).getByPlaceholder('(201) 555-').click();
    await page.keyboard.type('2145561414');
    await page.waitForTimeout(1000);
    await page.getByRole('button', { name: 'Next Step' }).click();
    //await page.getByRole('row', { name: 'Full Conference $' }).locator('span').click();
    const select = page.locator('select[formcontrolname="productId"]');
    await page.waitForTimeout(1000);
    const options = await select.locator('option').all();
    for (const option of options) {
      const text = await option.textContent();
      if (text && text.toLowerCase().includes('breakfast')) {
        const value = await option.getAttribute('value');
        if (value) await select.selectOption(value);
        break;
      }
    }
    await page.waitForTimeout(1000);
    await page.getByRole('button', { name: 'Checkout ' }).click();
    await page.waitForTimeout(1000);
    await page.getByRole('button', { name: ' Pay' }).click();
    await page.getByRole('button', { name: ' Confirm Billing Address' }).click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').fill('4111 1111 1111 1111');
    await page.getByPlaceholder('MM ').click();
    await page.getByPlaceholder('MM ').fill('12');
    await page.getByPlaceholder(' YY').click();
    await page.getByPlaceholder(' YY').fill('27');
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').click();
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').fill('123');
    await page.waitForTimeout(1000);
    await page.getByRole('button', { name: 'Pay Now' }).click();
    //await page.getByRole('button', { name: 'Register without Payment' }).click();
    await expect(page.getByTestId('confirmation-page')).toContainText('Thanks for Registering!');
    await expect(page.getByTestId('confirmation-page')).toContainText('You will receive an email soon with your receipt and more information.');
    // Verify that the user was created
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
    await expect(page.getByRole('cell', { name: 'License1' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Pack1' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'License Pack 1 Company' })).toBeVisible();
  });

  test('add attendee that purchases a fancy pen license pack', async ({ page }) => {
    // Add attendee using url via online registration that purchases a license pack
    await page.goto(config.registrationLink);
    await page.getByTestId('email').click();
    await page.getByTestId('email').fill('licensepack2@test.com');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.getByTestId('first-name').click();
    await page.getByTestId('first-name').fill('License2');
    await page.getByTestId('last-name').click();
    await page.getByTestId('last-name').fill('Pack2');
    await page.getByTestId('company-name').click();
    await page.getByTestId('company-name').fill('License Pack 2 Company');
    await page.getByTestId('title').click();
    await page.getByTestId('title').fill('LP2');
    await page.locator('[data-testid="address-input-component-line1"]').click();
    await page.locator('[data-testid="address-input-component-line1"]').fill('6442 Some Rd.');
    await page.locator('[data-testid="address-input-component-city"]').click();
    await page.locator('[data-testid="address-input-component-city"]').fill('Dallas');
    await page.locator('[data-testid="address-input-component-administrative-division"]').selectOption('Texas');
    await page.locator('[data-testid="address-input-component-postal-code"]').click();
    await page.locator('[data-testid="address-input-component-postal-code"]').fill('75036');
    await page.locator('demographics-dropdown').getByRole('combobox').selectOption('Pilsner');
    await page.locator('label').filter({ hasText: 'Yes' }).locator('span').click();
    await page.waitForTimeout(1000);
    await page.locator('form-field').filter({ hasText: '* Phone' }).getByPlaceholder('(201) 555-').click();
    await page.keyboard.type('2145571314');
    await page.locator('form-field').filter({ hasText: 'Mobile Phone' }).getByPlaceholder('(201) 555-').click();
    await page.keyboard.type('2145561414');
    await page.waitForTimeout(1000);
    await page.getByRole('button', { name: 'Next Step' }).click();
    //await page.getByRole('row', { name: 'Full Conference $' }).locator('span').click();
    const select = page.locator('select[formcontrolname="productId"]');
    await page.waitForTimeout(1000);
    const options = await select.locator('option').all();
    for (const option of options) {
      const text = await option.textContent();
      if (text && text.toLowerCase().includes('fancy pen')) {
        const value = await option.getAttribute('value');
        if (value) await select.selectOption(value);
        break;
      }
    }
    await page.waitForTimeout(1000);
    await page.getByRole('button', { name: 'Checkout ' }).click();
    await page.waitForTimeout(1000);
    await page.getByRole('button', { name: ' Pay' }).click();
    await page.getByRole('button', { name: ' Confirm Billing Address' }).click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').fill('4111 1111 1111 1111');
    await page.getByPlaceholder('MM ').click();
    await page.getByPlaceholder('MM ').fill('12');
    await page.getByPlaceholder(' YY').click();
    await page.getByPlaceholder(' YY').fill('27');
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').click();
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').fill('123');
    await page.waitForTimeout(1000);
    await page.getByRole('button', { name: 'Pay Now' }).click();
    //await page.getByRole('button', { name: 'Register without Payment' }).click();
    await expect(page.getByTestId('confirmation-page')).toContainText('Thanks for Registering!');
    await expect(page.getByTestId('confirmation-page')).toContainText('You will receive an email soon with your receipt and more information.');
    // Verify that the user was created
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
    await expect(page.getByRole('cell', { name: 'License2' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Pack2' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'License Pack 2 Company' })).toBeVisible();
  });

  test('add attendee that purchases a sunglasses license pack', async ({ page }) => {
    // Add attendee using url via online registration that purchases a license pack
    await page.goto(config.registrationLink);
    await page.getByTestId('email').click();
    await page.getByTestId('email').fill('licensepack3@test.com');
    await page.getByRole('button', { name: 'Next Step' }).click();
    await page.getByTestId('first-name').click();
    await page.getByTestId('first-name').fill('License3');
    await page.getByTestId('last-name').click();
    await page.getByTestId('last-name').fill('Pack3');
    await page.getByTestId('company-name').click();
    await page.getByTestId('company-name').fill('License Pack 3 Company');
    await page.getByTestId('title').click();
    await page.getByTestId('title').fill('LP3');
    await page.locator('[data-testid="address-input-component-line1"]').click();
    await page.locator('[data-testid="address-input-component-line1"]').fill('6442 Some Rd.');
    await page.locator('[data-testid="address-input-component-city"]').click();
    await page.locator('[data-testid="address-input-component-city"]').fill('Dallas');
    await page.locator('[data-testid="address-input-component-administrative-division"]').selectOption('Texas');
    await page.locator('[data-testid="address-input-component-postal-code"]').click();
    await page.locator('[data-testid="address-input-component-postal-code"]').fill('75036');
    await page.locator('demographics-dropdown').getByRole('combobox').selectOption('Pilsner');
    await page.locator('label').filter({ hasText: 'Yes' }).locator('span').click();
    await page.waitForTimeout(1000);
    await page.locator('form-field').filter({ hasText: '* Phone' }).getByPlaceholder('(201) 555-').click();
    await page.keyboard.type('2145571314');
    await page.locator('form-field').filter({ hasText: 'Mobile Phone' }).getByPlaceholder('(201) 555-').click();
    await page.keyboard.type('2145561414');
    await page.waitForTimeout(1000);
    await page.getByRole('button', { name: 'Next Step' }).click();
    //await page.getByRole('row', { name: 'Full Conference $' }).locator('span').click();
    const select = page.locator('select[formcontrolname="productId"]');
    await page.waitForTimeout(1000);
    const options = await select.locator('option').all();
    for (const option of options) {
      const text = await option.textContent();
      if (text && text.toLowerCase().includes('sunglasses')) {
        const value = await option.getAttribute('value');
        if (value) await select.selectOption(value);
        break;
      }
    }
    await page.waitForTimeout(1000);
    await page.getByRole('button', { name: 'Checkout ' }).click();
    await page.waitForTimeout(1000);
    await page.getByRole('button', { name: ' Pay' }).click();
    await page.getByRole('button', { name: ' Confirm Billing Address' }).click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').click();
    await page.frameLocator('iframe[name^="spreedly-number-frame"]').getByPlaceholder('1111 1111 1111').fill('4111 1111 1111 1111');
    await page.getByPlaceholder('MM ').click();
    await page.getByPlaceholder('MM ').fill('12');
    await page.getByPlaceholder(' YY').click();
    await page.getByPlaceholder(' YY').fill('27');
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').click();
    await page.frameLocator('iframe[name^="spreedly-cvv-frame"]').getByPlaceholder('123').fill('123');
    await page.waitForTimeout(1000);
    await page.getByRole('button', { name: 'Pay Now' }).click();
    //await page.getByRole('button', { name: 'Register without Payment' }).click();
    await expect(page.getByTestId('confirmation-page')).toContainText('Thanks for Registering!');
    await expect(page.getByTestId('confirmation-page')).toContainText('You will receive an email soon with your receipt and more information.');
    // Verify that the user was created
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName);
    await expect(page.getByRole('cell', { name: 'License3' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Pack3' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'License Pack 3 Company' })).toBeVisible();
  });

  // tests to check license count and download functionality
  test('count licenses and check download functionality for breakfast license pack', async ({ page }) => {
    // Go to attendees, open license pack 1, and navigate to lead retrieval license list
    await page.getByRole('cell', { name: 'License1' }).click();
    const page1Promise = page.waitForEvent('popup');
    await page.getByRole('link', { name: 'Attendee Portal ' }).click();
    const page1 = await page1Promise;
    await page1.getByRole('button', { name: 'Next Step' }).click();
    await page1.getByRole('button', { name: 'Next Step' }).click();
    await page1.getByRole('button', { name: 'Next Step' }).click();

    // Download and test all download buttons
    const page19Promise = page1.waitForEvent('popup');
    const downloadPromise = page1.waitForEvent('download');
    await page1.getByRole('link', { name: 'Download All Scans' }).click();
    const page19 = await page19Promise;
    const download = await downloadPromise;

    // Verify first download is a CSV file
    expect(download.suggestedFilename()).toMatch(/\.csv$/i);

    const page20Promise = page1.waitForEvent('popup');
    const download1Promise = page1.waitForEvent('download');
    await page1.getByRole('link', { name: 'Download Scans' }).click();
    const page20 = await page20Promise;
    const download1 = await download1Promise;

    // Verify second download is a CSV file
    expect(download1.suggestedFilename()).toMatch(/\.csv$/i);

    // Verify that the correct number of lead retrieval licenses are given on the page
    const cells = await page1.getByRole('cell', { name: 'UTXX' }).all();
    expect(cells).toHaveLength(1);
  });

  test('count licenses and check download functionality for fancy pen license pack', async ({ page }) => {
    // Go to attendees, open license pack 1, and navigate to lead retrieval license list
    await page.getByRole('cell', { name: 'License2' }).click();
    const page1Promise = page.waitForEvent('popup');
    await page.getByRole('link', { name: 'Attendee Portal ' }).click();
    const page1 = await page1Promise;
    await page1.getByRole('button', { name: 'Next Step' }).click();
    await page1.getByRole('button', { name: 'Next Step' }).click();
    await page1.getByRole('button', { name: 'Next Step' }).click();

    // Download and test all download buttons
    const page19Promise = page1.waitForEvent('popup');
    const downloadPromise = page1.waitForEvent('download');
    await page1.getByRole('link', { name: 'Download All Scans' }).click();
    const page19 = await page19Promise;
    const download = await downloadPromise;

    // Verify first download is a CSV file
    expect(download.suggestedFilename()).toMatch(/\.csv$/i);

    // Second Download
    const page20Promise = page1.waitForEvent('popup');
    const download1Promise = page1.waitForEvent('download');
    await page1.getByRole('link', { name: 'Download Scans' }).first().click();
    const page20 = await page20Promise;
    const download1 = await download1Promise;

    // Verify second download is a CSV file
    expect(download1.suggestedFilename()).toMatch(/\.csv$/i);

    // Third Download
    const page21Promise = page1.waitForEvent('popup');
    const download2Promise = page1.waitForEvent('download');
    await page1.getByRole('link', { name: 'Download Scans' }).nth(1).click();
    const page21 = await page21Promise;
    const download2 = await download2Promise;

    // Verify third download is a CSV file
    expect(download2.suggestedFilename()).toMatch(/\.csv$/i);

    // Fourth Download
    const page22Promise = page1.waitForEvent('popup');
    const download3Promise = page1.waitForEvent('download');
    await page1.getByRole('link', { name: 'Download Scans' }).nth(2).click();
    const page22 = await page22Promise;
    const download3 = await download3Promise;

    // Verify fourth download is a CSV file
    expect(download3.suggestedFilename()).toMatch(/\.csv$/i);

    // Verify that the correct number of lead retrieval licenses are given on the page
    const cells = await page1.getByRole('cell', { name: 'UTXX' }).all();
    expect(cells).toHaveLength(3);
  });

  test('count licenses and check download functionality for sunglasses license pack', async ({ page }) => {
    // Go to attendees, open license pack 1, and navigate to lead retrieval license list
    await page.getByRole('cell', { name: 'License3' }).click();
    const page1Promise = page.waitForEvent('popup');
    await page.getByRole('link', { name: 'Attendee Portal ' }).click();
    const page1 = await page1Promise;
    await page1.getByRole('button', { name: 'Next Step' }).click();
    await page1.getByRole('button', { name: 'Next Step' }).click();
    await page1.getByRole('button', { name: 'Next Step' }).click();

    // Download and test all download buttons
    const page19Promise = page1.waitForEvent('popup');
    const downloadPromise = page1.waitForEvent('download');
    await page1.getByRole('link', { name: 'Download All Scans' }).click();
    const page19 = await page19Promise;
    const download = await downloadPromise;

    // Verify first download is a CSV file
    expect(download.suggestedFilename()).toMatch(/\.csv$/i);

    // Second Download
    const page20Promise = page1.waitForEvent('popup');
    const download1Promise = page1.waitForEvent('download');
    await page1.getByRole('link', { name: 'Download Scans' }).first().click();
    const page20 = await page20Promise;
    const download1 = await download1Promise;

    // Verify second download is a CSV file
    expect(download1.suggestedFilename()).toMatch(/\.csv$/i);

    // Third Download
    const page21Promise = page1.waitForEvent('popup');
    const download2Promise = page1.waitForEvent('download');
    await page1.getByRole('link', { name: 'Download Scans' }).nth(1).click();
    const page21 = await page21Promise;
    const download2 = await download2Promise;

    // Verify third download is a CSV file
    expect(download2.suggestedFilename()).toMatch(/\.csv$/i);

    // Fourth Download
    const page22Promise = page1.waitForEvent('popup');
    const download3Promise = page1.waitForEvent('download');
    await page1.getByRole('link', { name: 'Download Scans' }).nth(2).click();
    const page22 = await page22Promise;
    const download3 = await download3Promise;

    // Verify fourth download is a CSV file
    expect(download3.suggestedFilename()).toMatch(/\.csv$/i);

    // Fifth Download
    const page23Promise = page1.waitForEvent('popup');
    const download4Promise = page1.waitForEvent('download');
    await page1.getByRole('link', { name: 'Download Scans' }).nth(3).click();
    const page23 = await page23Promise;
    const download4 = await download4Promise;

    // Verify fifth download is a CSV file
    expect(download4.suggestedFilename()).toMatch(/\.csv$/i);

    // Sixth Download
    const page24Promise = page1.waitForEvent('popup');
    const download5Promise = page1.waitForEvent('download');
    await page1.getByRole('link', { name: 'Download Scans' }).nth(4).click();
    const page24 = await page24Promise;
    const download5 = await download5Promise;

    // Verify sixth download is a CSV file
    expect(download5.suggestedFilename()).toMatch(/\.csv$/i);

    // Verify that the correct number of lead retrieval licenses are given on the page
    const cells = await page1.getByRole('cell', { name: 'UTXX' }).all();
    expect(cells).toHaveLength(5);
  });

  test('Should send lead retreival registration confirmation email', async ({ page }) => {
    // get list of latest emails
    const newEmailList = await apiContext.get('/api/Messages?mailboxName=Default&sortColumn=receivedDate&sortIsDescending=true&page=1&pageSize=5');
    expect(newEmailList.ok()).toBeTruthy();
    let newEmails = await newEmailList.json();
    // find email for registrant
    let actualEmailSummary = newEmails.results.find((x: { deliveredTo: string }) => x.deliveredTo === 'licensepack1@test.com');
    await expect(actualEmailSummary).not.toBeNull();
    await expect(actualEmailSummary.subject.includes('Registration Confirmation')).toBeTruthy();
    // get email details
    let emailDetails = await apiContext.get('/api/Messages/' + actualEmailSummary.id);
    expect(emailDetails.ok()).toBeTruthy();
    let actualDetails = await emailDetails.json();
    // find smtp header and check email type
    let smtpHeader = actualDetails.headers.find((x: { name: string }) => x.name === 'X-SMTPAPI');
    expect(smtpHeader).not.toBeNull();
    expect(smtpHeader.value.includes('RegistrantConfirmationEmail')).toBeTruthy();
    // get email content
    let email = await apiContext.get('/api/Messages/' + actualEmailSummary.id + '/html');
    expect(email.ok()).toBeTruthy();
    let emailContent = await email.json();
    // check values sent in email
    await expect(emailContent.includes('Breakfast')).toBeTruthy();
    await expect(emailContent.includes('$7.00')).toBeTruthy();
    await expect(emailContent.includes("Charged License1 Pack1's visa card ending in 1111")).toBeTruthy();
    await expect(emailContent.includes('Activation Code')).toBeTruthy();
    await expect(menuHelper.countOccurances(emailContent, 'UTXX')).toBe(1);
    // find email for registrant
    actualEmailSummary = newEmails.results.find((x: { deliveredTo: string }) => x.deliveredTo === 'licensepack2@test.com');
    await expect(actualEmailSummary).not.toBeNull();
    await expect(actualEmailSummary.subject.includes('Registration Confirmation')).toBeTruthy();
    // get email details
    emailDetails = await apiContext.get('/api/Messages/' + actualEmailSummary.id);
    expect(emailDetails.ok()).toBeTruthy();
    actualDetails = await emailDetails.json();
    // find smtp header and check email type
    smtpHeader = actualDetails.headers.find((x: { name: string }) => x.name === 'X-SMTPAPI');
    expect(smtpHeader).not.toBeNull();
    expect(smtpHeader.value.includes('RegistrantConfirmationEmail')).toBeTruthy();
    // get email content
    email = await apiContext.get('/api/Messages/' + actualEmailSummary.id + '/html');
    expect(email.ok()).toBeTruthy();
    emailContent = await email.json();
    // check values sent in email
    await expect(emailContent.includes('Fancy Pen')).toBeTruthy();
    await expect(emailContent.includes('$23.00')).toBeTruthy();
    await expect(emailContent.includes("Charged License2 Pack2's visa card ending in 1111")).toBeTruthy();
    await expect(emailContent.includes('Activation Code')).toBeTruthy();
    await expect(menuHelper.countOccurances(emailContent, 'UTXX')).toBe(3);
    // find email for registrant
    actualEmailSummary = newEmails.results.find((x: { deliveredTo: string }) => x.deliveredTo === 'licensepack3@test.com');
    await expect(actualEmailSummary).not.toBeNull();
    await expect(actualEmailSummary.subject.includes('Registration Confirmation')).toBeTruthy();
    // get email details
    emailDetails = await apiContext.get('/api/Messages/' + actualEmailSummary.id);
    expect(emailDetails.ok()).toBeTruthy();
    actualDetails = await emailDetails.json();
    // find smtp header and check email type
    smtpHeader = actualDetails.headers.find((x: { name: string }) => x.name === 'X-SMTPAPI');
    expect(smtpHeader).not.toBeNull();
    expect(smtpHeader.value.includes('RegistrantConfirmationEmail')).toBeTruthy();
    // get email content
    email = await apiContext.get('/api/Messages/' + actualEmailSummary.id + '/html');
    expect(email.ok()).toBeTruthy();
    emailContent = await email.json();
    // check values sent in email
    await expect(emailContent.includes('Sunglasses')).toBeTruthy();
    await expect(emailContent.includes('$65.00')).toBeTruthy();
    await expect(emailContent.includes("Charged License3 Pack3's visa card ending in 1111")).toBeTruthy();
    await expect(emailContent.includes('Activation Code')).toBeTruthy();
    await expect(menuHelper.countOccurances(emailContent, 'UTXX')).toBe(5);
  });

  test('should have a single license allocation', async ({ page }) => {
    await page.getByRole('cell', { name: 'License1' }).click();
    let url = page.url();
    let index = url.lastIndexOf('/');
    let registrantId = url.substring(index + 1);
    const licenseAllocationResponse = await leadrContext.get('/LeadRetrieval/GetLicenseAllocations?purchasingRegistrantId=' + registrantId);
    expect(licenseAllocationResponse.ok()).toBeTruthy();
    let licenses = await licenseAllocationResponse.json();
    await expect(licenses.length).toBe(1);
  });

  test('should have a three license allocations', async ({ page }) => {
    await page.getByRole('cell', { name: 'License2' }).click();
    let url = page.url();
    let index = url.lastIndexOf('/');
    let registrantId = url.substring(index + 1);
    const licenseAllocationResponse = await leadrContext.get('/LeadRetrieval/GetLicenseAllocations?purchasingRegistrantId=' + registrantId);
    expect(licenseAllocationResponse.ok()).toBeTruthy();
    let licenses = await licenseAllocationResponse.json();
    await expect(licenses.length).toBe(3);
  });

  test('should have a five license allocations', async ({ page }) => {
    await page.getByRole('cell', { name: 'License3' }).click();
    let url = page.url();
    let index = url.lastIndexOf('/');
    let registrantId = url.substring(index + 1);
    const licenseAllocationResponse = await leadrContext.get('/LeadRetrieval/GetLicenseAllocations?purchasingRegistrantId=' + registrantId);
    expect(licenseAllocationResponse.ok()).toBeTruthy();
    let licenses = await licenseAllocationResponse.json();
    await expect(licenses.length).toBe(5);
  });

  let installId: string = '';

  test('should activate a license', async ({ page }) => {
    await page.getByRole('cell', { name: 'License1' }).click();
    let url = page.url();
    let index = url.lastIndexOf('/');
    let registrantId = url.substring(index + 1);
    const licenseAllocationResponse = await leadrContext.get('/LeadRetrieval/GetLicenseAllocations?purchasingRegistrantId=' + registrantId);
    expect(licenseAllocationResponse.ok()).toBeTruthy();
    let licenses = await licenseAllocationResponse.json();
    await expect(licenses.length).toBe(1);
    let license = licenses[0];
    let activationResponse = await leadrContext.post('/LeadRetrieval/RegisterLeadRetrievalDevice', {
      data: {
        activationId: license.activationId,
        activatingUserEmailAddress: 'test@nomail.com',
        activatedDeviceName: 'Test Device',
      },
    });

    expect(activationResponse.ok()).toBeTruthy();
    let response = await activationResponse.json();
    await expect(response.installId).not.toBeNull();
    installId = response.installId;
  });

  test('should not delete license allocation when attendee portal is saved', async ({ page }) => {
    // Go to attendees, open license pack 1, and navigate to lead retrieval license list
    // save the attendee portal and ensure the sales ledger is not changed and the
    // license allocation is not changed since there are no product or selections displayed
    // on the attendee portal page.
    await page.getByRole('cell', { name: 'License1' }).click();
    const page1Promise = page.waitForEvent('popup');
    await page.getByRole('link', { name: 'Attendee Portal ' }).click();
    const page1 = await page1Promise;
    await page1.getByRole('button', { name: 'Next Step' }).click();
    await page1.getByRole('button', { name: 'Next Step' }).click();
    await page1.getByRole('button', { name: 'Next Step' }).click();
    await page1.getByRole('button', { name: 'Save' }).click();
    await expect(page1.getByText('Your registration is up to date!')).toBeVisible();
    await page.reload();
    await page.getByRole('cell', { name: 'License1' }).click();
    await expect(page.locator('registrant-manage-products')).toContainText('Breakfast');
    let url = page.url();
    let index = url.lastIndexOf('/');
    let registrantId = url.substring(index + 1);
    const licenseAllocationResponse = await leadrContext.get('/LeadRetrieval/GetLicenseAllocations?purchasingRegistrantId=' + registrantId);
    expect(licenseAllocationResponse.ok()).toBeTruthy();
    let licenses = await licenseAllocationResponse.json();
    await expect(licenses.length).toBe(1);
  });

  test('should increase license count when quantity is increased', async ({ page }) => {
    await page.getByRole('cell', { name: 'License3' }).click();
    await page.getByRole('row', { name: ' Sunglasses' }).locator('a').click();
    await page.getByText('Edit', { exact: true }).click();
    await page.getByTestId('quantity').selectOption('2');
    await page.getByRole('button', { name: ' Save' }).click();
    await page.waitForTimeout(10000);
    await expect(page.locator('registrant-manage-products')).toContainText('2');
    let url = page.url();
    let index = url.lastIndexOf('/');
    let registrantId = url.substring(index + 1);
    const licenseAllocationResponse = await leadrContext.get('/LeadRetrieval/GetLicenseAllocations?purchasingRegistrantId=' + registrantId);
    expect(licenseAllocationResponse.ok()).toBeTruthy();
    let licenses = await licenseAllocationResponse.json();
    await expect(licenses.length).toBe(10);
  });

  test('should decrease license count when quantity is decreased', async ({ page }) => {
    await page.getByRole('cell', { name: 'License3' }).click();
    await page.getByRole('row', { name: ' Sunglasses' }).locator('a').click();
    await page.getByText('Edit', { exact: true }).click();
    await page.getByTestId('quantity').selectOption('1');
    await page.getByRole('button', { name: ' Save' }).click();
    await page.waitForTimeout(10000);
    let url = page.url();
    let index = url.lastIndexOf('/');
    let registrantId = url.substring(index + 1);
    const licenseAllocationResponse = await leadrContext.get('/LeadRetrieval/GetLicenseAllocations?purchasingRegistrantId=' + registrantId);
    expect(licenseAllocationResponse.ok()).toBeTruthy();
    let licenses = await licenseAllocationResponse.json();
    await expect(licenses.length).toBe(5);
  });
});
