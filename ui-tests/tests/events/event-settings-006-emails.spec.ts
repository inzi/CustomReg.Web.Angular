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
let menuItem = 'EmailSettings';

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
  await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
});

test.describe('Event Settings Emails', () => {
  test('should have certain options for multi registration', { tag: ['@fees-only', '@taxes-only', '@multi-reg'] }, async ({ page }) => {
    var options = await page.locator('[name="selectedEmail"] > option');
    await expect(options).toHaveText([
      '-- Choose an Email Template --',
      'Confirmation Email',
      ' Group Receipt Email ',
      ' Exhibitor Welcome Email ',
      ' Exhibitor Group Email ',
      'Attendee Access Email',
      'Access code email',
      'AbandonmentEmail',
    ]);
  });

  test('should have certain options for regular registration', { tag: '@regression' }, async ({ page }) => {
    var options = await page.locator('[name="selectedEmail"] > option');
    await expect(options).toHaveText(['-- Choose an Email Template --', 'Confirmation Email', ' Exhibitor Welcome Email ', 'Attendee Access Email', 'Access code email', 'AbandonmentEmail']);
  });

  test('should have certain options if qualification is enabled for regular registration', { tag: '@regression' }, async ({ page }) => {
    await menuHelper.openMenuItem('GeneralSettings', page, config.eventSafeCssName, 'EventSettings');

    await page.locator('label').filter({ hasText: 'Qualification Enabled' }).click();
    await page.locator('input[name="parentTenantId"]').click();

    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');

    var options = await page.locator('[name="selectedEmail"] > option');
    await expect(options).toHaveText(['-- Choose an Email Template --', ' Pending Qualification Email ', 'Confirmation Email', ' Exhibitor Welcome Email ', 'Attendee Access Email', 'Access code email', 'AbandonmentEmail']);
  });

  test('should have certain options if qualification is enabled for multi registration', { tag: ['@fees-only', '@taxes-only', '@multi-reg'] }, async ({ page }) => {
    await menuHelper.openMenuItem('GeneralSettings', page, config.eventSafeCssName, 'EventSettings');

    await page.locator('label').filter({ hasText: 'Qualification Enabled' }).click();

    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');

    var options = await page.locator('[name="selectedEmail"] > option');
    await expect(options).toHaveText([
      '-- Choose an Email Template --',
      ' Pending Qualification Email ',
      'Confirmation Email',
      ' Group Pending Qualification Email ',
      ' Group Receipt Email ',
      ' Exhibitor Welcome Email ',
      ' Exhibitor Group Email ',
      'Attendee Access Email',
      'Access code email',
      'AbandonmentEmail',
    ]);
  });

  test('should have certain options if check-in email is enabled for regular registration', { tag: '@regression' }, async ({ page }) => {
    await menuHelper.openMenuItem('GeneralSettings', page, config.eventSafeCssName, 'EventSettings');

    await page.locator('label').filter({ hasText: 'Check-In Email Enabled' }).click();

    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');

    var options = await page.locator('[name="selectedEmail"] > option');
    await expect(options).toHaveText([
      '-- Choose an Email Template --',
      ' Pending Qualification Email ',
      'Confirmation Email',
      ' Exhibitor Welcome Email ',
      ' Check-In Email ',
      'Attendee Access Email',
      'Access code email',
      'AbandonmentEmail',
    ]);
  });

  test('should have certain options if check-in email is enabled for multi registration', { tag: ['@fees-only', '@taxes-only', '@multi-reg'] }, async ({ page }) => {
    await menuHelper.openMenuItem('GeneralSettings', page, config.eventSafeCssName, 'EventSettings');

    await page.locator('label').filter({ hasText: 'Check-In Email Enabled' }).click();

    await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');

    var options = await page.locator('[name="selectedEmail"] > option');
    await expect(options).toHaveText([
      '-- Choose an Email Template --',
      ' Pending Qualification Email ',
      'Confirmation Email',
      ' Group Pending Qualification Email ',
      ' Group Receipt Email ',
      ' Exhibitor Welcome Email ',
      ' Exhibitor Group Email ',
      ' Check-In Email ',
      'Attendee Access Email',
      'Access code email',
      'AbandonmentEmail',
    ]);
  });

  test('should disable qualification and check-in emails', { tag: ['@regression', '@fees-only', '@taxes-only', '@multi-reg'] }, async ({ page }) => {
    await menuHelper.openMenuItem('GeneralSettings', page, config.eventSafeCssName, 'EventSettings');

    await page.locator('label').filter({ hasText: 'Qualification Enabled' }).click();
    await page.locator('label').filter({ hasText: 'Check-In Email Enabled' }).click();
  });

  test('check default placeholder values for regular registration', { tag: '@regression' }, async ({ page }) => {
    // Check placeholder values
    await page.locator('[name="selectedEmail"]').selectOption('1');
    await expect(page.locator('[name="subject"]')).toHaveValue('{EVENT_NAME} Registration Confirmation');
    await page.locator('[name="selectedEmail"]').selectOption('4');
    await expect(page.locator('[name="subject"]')).toHaveValue('{EVENT_NAME} Exhibitor Welcome');
    await page.locator('[name="selectedEmail"]').selectOption('7');
    await expect(page.locator('[name="subject"]')).toHaveValue('Log back into your registration for {EVENT_NAME}');
    await page.locator('[name="selectedEmail"]').selectOption('8');
    await expect(page.locator('[name="subject"]')).toHaveValue('Registration access code for {EVENT_NAME}');
  });

  // This test works, but it removes the styling from the email templates for some reason, so comment out if needed
  test('check default placeholder values for multi registration', { tag: ['@fees-only', '@taxes-only', '@multi-reg'] }, async ({ page }) => {
    // Check placeholder values
    await page.locator('[name="selectedEmail"]').selectOption('1');
    await expect(page.locator('[name="subject"]')).toHaveValue('{EVENT_NAME} Registration Confirmation');
    await page.locator('select[name="selectedEmail"]').selectOption('3');
    await expect(page.locator('[name="subject"]')).toHaveValue('{EVENT_NAME} Group Registration Receipt');
    await page.locator('[name="selectedEmail"]').selectOption('4');
    await expect(page.locator('[name="subject"]')).toHaveValue('{EVENT_NAME} Exhibitor Welcome');
    await page.locator('[name="selectedEmail"]').selectOption('5');
    await expect(page.locator('[name="subject"]')).toHaveValue('{EVENT_NAME} Group Confirmation');
    await page.locator('[name="selectedEmail"]').selectOption('7');
    await expect(page.locator('[name="subject"]')).toHaveValue('Log back into your registration for {EVENT_NAME}');
    await page.locator('[name="selectedEmail"]').selectOption('8');
    await expect(page.locator('[name="subject"]')).toHaveValue('Registration access code for {EVENT_NAME}');
  });

  // This test works, but it removes the styling from the email templates for some reason, so comment out if needed
  test('create/edit email templates for regular registration', { tag: '@regression' }, async ({ page }) => {
    // ACT - Using more specific selectors for the comboboxes
    // Select template 1 using the specific name attribute
    await page.locator('select[name="selectedEmail"]').selectOption('1');
    await page.waitForTimeout(500);
    await page.locator('[name="subject"]').click();
    await page.locator('[name="subject"]').fill('{EVENT_NAME} Registration Confirmation Subject TEST');

    // Use a method that triggers change events in the editor
    await page
      .frameLocator('iframe')
      .locator('body')
      .evaluate(body => {
        // Set content
        body.innerHTML =
          ' <div> {EVENT_NAME} TEST</div><div>Welcome to {EVENT_NAME}. TEST</div><div>Here are the details about your registration</div><div>{SUMMARY_TABLE}<br>{PAYMENT_TABLE}<br>{PAYMENT_STATUS}</div><div>Log in</div><div>Conf. Number: {CONFIRMATION_NUMBER}</div><div>{BARCODE}</div><div>© {EVENT_NAME}</div>';

        // Create and dispatch input event to simulate user input
        const inputEvent = new Event('input', { bubbles: true });
        body.dispatchEvent(inputEvent);

        // Create and dispatch change event
        const changeEvent = new Event('change', { bubbles: true });
        body.dispatchEvent(changeEvent);
      });

    await page.locator('[name="email-bcc"]').click();
    await page.locator('[name="email-bcc"]').fill('TESTBBC');
    await page.getByRole('button', { name: ' Save' }).click();
    await page.waitForTimeout(1000); // Give more time for save to complete

    // Template 4
    await page.locator('select[name="selectedEmail"]').selectOption('4');
    await page.waitForTimeout(500);
    await page.locator('[name="subject"]').click();
    await page.locator('[name="subject"]').fill('{EVENT_NAME} Exhibitor Welcome TEST');

    await page
      .frameLocator('iframe')
      .locator('body')
      .evaluate(body => {
        body.innerHTML =
          ' <div> {EVENT_NAME} TEST</div><div>Welcome to {EVENT_NAME}. TEST</div><div>Use the link below to login to your account and register your booth staff:</div><div>Log in</div><div>Company Name: {COMPANY_NAME}</div><div>© {EVENT_NAME}</div>';

        // Trigger events
        const inputEvent = new Event('input', { bubbles: true });
        body.dispatchEvent(inputEvent);
        const changeEvent = new Event('change', { bubbles: true });
        body.dispatchEvent(changeEvent);
      });

    await page.locator('[name="email-bcc"]').click();
    await page.locator('[name="email-bcc"]').fill('TESTBBC');
    await page.getByRole('button', { name: ' Save' }).click();
    await page.waitForTimeout(1000);

    // Template 7
    await page.locator('select[name="selectedEmail"]').selectOption('7');
    await page.waitForTimeout(500);
    await page.locator('[name="subject"]').click();
    await page.locator('[name="subject"]').fill('Log back into your registration for {EVENT_NAME} TEST');

    await page
      .frameLocator('iframe')
      .locator('body')
      .evaluate(body => {
        body.innerHTML = ' <div> {EVENT_NAME} TEST</div><div>Access your registration for {EVENT_NAME} TEST</div><div>This email will expire in 30 minutes</div><div>{ATTENDEE_PORTAL_TEMP_LINK}</div><div>© {EVENT_NAME}</div>';

        // Trigger events
        const inputEvent = new Event('input', { bubbles: true });
        body.dispatchEvent(inputEvent);
        const changeEvent = new Event('change', { bubbles: true });
        body.dispatchEvent(changeEvent);
      });

    await page.locator('[name="email-bcc"]').click();
    await page.locator('[name="email-bcc"]').fill('TESTBBC');
    await page.getByRole('button', { name: ' Save' }).click();
    await page.waitForTimeout(1000);

    // Template 8
    await page.locator('select[name="selectedEmail"]').selectOption('8');
    await page.waitForTimeout(500);
    await page.locator('[name="subject"]').click();
    await page.locator('[name="subject"]').fill('Registration access code for {EVENT_NAME} TEST');

    await page
      .frameLocator('iframe')
      .locator('body')
      .evaluate(body => {
        body.innerHTML = ' <div> {EVENT_NAME} TEST</div><div>Access your registration for {EVENT_NAME} TEST</div><div>This code will expire in 30 minutes</div><div>{ATTENDEE_ACCESS_CODE}</div><div>© {EVENT_NAME}</div>';

        // Trigger events
        const inputEvent = new Event('input', { bubbles: true });
        body.dispatchEvent(inputEvent);
        const changeEvent = new Event('change', { bubbles: true });
        body.dispatchEvent(changeEvent);
      });

    await page.locator('[name="email-bcc"]').click();
    await page.locator('[name="email-bcc"]').fill('TESTBBC');
    await page.getByRole('button', { name: ' Save' }).click();
    await page.waitForTimeout(1000);

    // ASSERT Validate if all edits saved
    await page.getByRole('link', { name: ' Product Summary Grid' }).click();
    await page.getByRole('link', { name: ' Back to Email Settings' }).click();

    // Use the same specific selector for validation
    await page.locator('select[name="selectedEmail"]').selectOption('1');
    await page.waitForTimeout(500);
    await expect(page.locator('[name="subject"]')).toHaveValue('{EVENT_NAME} Registration Confirmation Subject TEST');
    await expect(page.locator('[name="email-bcc"]')).toHaveValue('TESTBBC');
    const iframe1Content = await page.frameLocator('iframe').locator('body').textContent();
    expect(iframe1Content).toContain('{EVENT_NAME} TEST');
    expect(iframe1Content).toContain('Welcome to {EVENT_NAME}');
    expect(iframe1Content).toContain('TEST');

    // Template 4
    await page.locator('select[name="selectedEmail"]').selectOption('4');
    await page.waitForTimeout(500);
    await expect(page.locator('[name="subject"]')).toHaveValue('{EVENT_NAME} Exhibitor Welcome TEST');
    await expect(page.locator('[name="email-bcc"]')).toHaveValue('TESTBBC');
    const iframe4Content = await page.frameLocator('iframe').locator('body').textContent();
    expect(iframe4Content).toContain('{EVENT_NAME} TEST');
    expect(iframe4Content).toContain('Welcome to {EVENT_NAME}');
    expect(iframe4Content).toContain('TEST');

    // Template 7
    await page.locator('select[name="selectedEmail"]').selectOption('7');
    await page.waitForTimeout(500);
    await expect(page.locator('[name="subject"]')).toHaveValue('Log back into your registration for {EVENT_NAME} TEST');
    await expect(page.locator('[name="email-bcc"]')).toHaveValue('TESTBBC');
    const iframe7Content = await page.frameLocator('iframe').locator('body').textContent();
    expect(iframe7Content).toContain('{EVENT_NAME} TEST');
    expect(iframe7Content).toContain('Access your registration for {EVENT_NAME}');
    expect(iframe7Content).toContain('TEST');

    // Template 8
    await page.locator('select[name="selectedEmail"]').selectOption('8');
    await page.waitForTimeout(500);
    await expect(page.locator('[name="subject"]')).toHaveValue('Registration access code for {EVENT_NAME} TEST');
    await expect(page.locator('[name="email-bcc"]')).toHaveValue('TESTBBC');
    const iframe8Content = await page.frameLocator('iframe').locator('body').textContent();
    expect(iframe8Content).toContain('{EVENT_NAME} TEST');
    expect(iframe8Content).toContain('Access your registration for {EVENT_NAME}');
    expect(iframe8Content).toContain('TEST');
  });

  test('create/edit email templates for multi registration', { tag: ['@fees-only', '@taxes-only', '@multi-reg'] }, async ({ page }) => {
    // ACT - Using more specific selectors for the comboboxes
    // Select template 1 using the specific name attribute
    await page.locator('select[name="selectedEmail"]').selectOption('1');
    await page.waitForTimeout(500);
    await page.locator('[name="subject"]').click();
    await page.locator('[name="subject"]').fill('{EVENT_NAME} Registration Confirmation Subject TEST');

    // Use a method that triggers change events in the editor
    await page
      .frameLocator('iframe')
      .locator('body')
      .evaluate(body => {
        // Set content
        body.innerHTML =
          ' <div> {EVENT_NAME} TEST</div><div>Welcome to {EVENT_NAME}. TEST</div><div>Here are the details about your registration</div><div>{SUMMARY_TABLE}<br>{PAYMENT_TABLE}<br>{PAYMENT_STATUS}</div><div>Log in</div><div>Conf. Number: {CONFIRMATION_NUMBER}</div><div>{BARCODE}</div><div>© {EVENT_NAME}</div>';

        // Create and dispatch input event to simulate user input
        const inputEvent = new Event('input', { bubbles: true });
        body.dispatchEvent(inputEvent);

        // Create and dispatch change event
        const changeEvent = new Event('change', { bubbles: true });
        body.dispatchEvent(changeEvent);
      });

    await page.locator('[name="email-bcc"]').click();
    await page.locator('[name="email-bcc"]').fill('TESTBBC');
    await page.getByRole('button', { name: ' Save' }).click();
    await page.waitForTimeout(1000); // Give more time for save to complete

    // Select template 3 using the specific name attribute
    await page.locator('select[name="selectedEmail"]').selectOption('3');
    await page.waitForTimeout(500);
    await page.locator('[name="subject"]').click();
    await page.locator('[name="subject"]').fill('{EVENT_NAME} Group Registration Receipt TEST');

    await page
      .frameLocator('iframe')
      .locator('body')
      .evaluate(body => {
        body.innerHTML = ' <div> {EVENT_NAME} TEST</div><div>Welcome to {EVENT_NAME}. TEST</div><div>Here is your receipt</div><div>{SUMMARY_TABLE}<br>{PAYMENT_TABLE}<br>{PAYMENT_STATUS}</div><div>© {EVENT_NAME}</div>';

        // Trigger events
        const inputEvent = new Event('input', { bubbles: true });
        body.dispatchEvent(inputEvent);
        const changeEvent = new Event('change', { bubbles: true });
        body.dispatchEvent(changeEvent);
      });

    await page.locator('[name="email-bcc"]').click();
    await page.locator('[name="email-bcc"]').fill('TESTBBC');
    await page.getByRole('button', { name: ' Save' }).click();
    await page.waitForTimeout(1000);

    // Template 4
    await page.locator('select[name="selectedEmail"]').selectOption('4');
    await page.waitForTimeout(500);
    await page.locator('[name="subject"]').click();
    await page.locator('[name="subject"]').fill('{EVENT_NAME} Exhibitor Welcome TEST');

    await page
      .frameLocator('iframe')
      .locator('body')
      .evaluate(body => {
        body.innerHTML =
          ' <div> {EVENT_NAME} TEST</div><div>Welcome to {EVENT_NAME}. TEST</div><div>Use the link below to login to your account and register your booth staff:</div><div>Log in</div><div>Company Name: {COMPANY_NAME}</div><div>© {EVENT_NAME}</div>';

        // Trigger events
        const inputEvent = new Event('input', { bubbles: true });
        body.dispatchEvent(inputEvent);
        const changeEvent = new Event('change', { bubbles: true });
        body.dispatchEvent(changeEvent);
      });

    await page.locator('[name="email-bcc"]').click();
    await page.locator('[name="email-bcc"]').fill('TESTBBC');
    await page.getByRole('button', { name: ' Save' }).click();
    await page.waitForTimeout(1000);

    // Template 5
    await page.locator('select[name="selectedEmail"]').selectOption('5');
    await page.waitForTimeout(500);
    await page.locator('[name="subject"]').click();
    await page.locator('[name="subject"]').fill('{EVENT_NAME} Group Confirmation TEST');

    await page
      .frameLocator('iframe')
      .locator('body')
      .evaluate(body => {
        body.innerHTML =
          ' <div> {EVENT_NAME} TEST</div><div>Welcome to {EVENT_NAME}. TEST</div><div>Here are the details about your group</div><div>Log in</div><div>Company Name: {COMPANY_NAME}</div><div>{EXHBITOR_STAFF_GRID}</div><div>© {EVENT_NAME}</div>';

        // Trigger events
        const inputEvent = new Event('input', { bubbles: true });
        body.dispatchEvent(inputEvent);
        const changeEvent = new Event('change', { bubbles: true });
        body.dispatchEvent(changeEvent);
      });

    await page.locator('[name="email-bcc"]').click();
    await page.locator('[name="email-bcc"]').fill('TESTBBC');
    await page.getByRole('button', { name: ' Save' }).click();
    await page.waitForTimeout(1000);

    // Template 7
    await page.locator('select[name="selectedEmail"]').selectOption('7');
    await page.waitForTimeout(500);
    await page.locator('[name="subject"]').click();
    await page.locator('[name="subject"]').fill('Log back into your registration for {EVENT_NAME} TEST');

    await page
      .frameLocator('iframe')
      .locator('body')
      .evaluate(body => {
        body.innerHTML = ' <div> {EVENT_NAME} TEST</div><div>Access your registration for {EVENT_NAME} TEST</div><div>This email will expire in 30 minutes</div><div>{ATTENDEE_PORTAL_TEMP_LINK}</div><div>© {EVENT_NAME}</div>';

        // Trigger events
        const inputEvent = new Event('input', { bubbles: true });
        body.dispatchEvent(inputEvent);
        const changeEvent = new Event('change', { bubbles: true });
        body.dispatchEvent(changeEvent);
      });

    await page.locator('[name="email-bcc"]').click();
    await page.locator('[name="email-bcc"]').fill('TESTBBC');
    await page.getByRole('button', { name: ' Save' }).click();
    await page.waitForTimeout(1000);

    // Template 8
    await page.locator('select[name="selectedEmail"]').selectOption('8');
    await page.waitForTimeout(500);
    await page.locator('[name="subject"]').click();
    await page.locator('[name="subject"]').fill('Registration access code for {EVENT_NAME} TEST');

    await page
      .frameLocator('iframe')
      .locator('body')
      .evaluate(body => {
        body.innerHTML = ' <div> {EVENT_NAME} TEST</div><div>Access your registration for {EVENT_NAME} TEST</div><div>This code will expire in 30 minutes</div><div>{ATTENDEE_ACCESS_CODE}</div><div>© {EVENT_NAME}</div>';

        // Trigger events
        const inputEvent = new Event('input', { bubbles: true });
        body.dispatchEvent(inputEvent);
        const changeEvent = new Event('change', { bubbles: true });
        body.dispatchEvent(changeEvent);
      });

    await page.locator('[name="email-bcc"]').click();
    await page.locator('[name="email-bcc"]').fill('TESTBBC');
    await page.getByRole('button', { name: ' Save' }).click();
    await page.waitForTimeout(1000);

    // ASSERT Validate if all edits saved
    await page.getByRole('link', { name: ' Product Summary Grid' }).click();
    await page.getByRole('link', { name: ' Back to Email Settings' }).click();

    // Use the same specific selector for validation
    await page.locator('select[name="selectedEmail"]').selectOption('1');
    await page.waitForTimeout(500);
    await expect(page.locator('[name="subject"]')).toHaveValue('{EVENT_NAME} Registration Confirmation Subject TEST');
    await expect(page.locator('[name="email-bcc"]')).toHaveValue('TESTBBC');
    const iframe1Content = await page.frameLocator('iframe').locator('body').textContent();
    expect(iframe1Content).toContain('{EVENT_NAME} TEST');
    expect(iframe1Content).toContain('Welcome to {EVENT_NAME}');
    expect(iframe1Content).toContain('TEST');

    // Template 3
    await page.locator('select[name="selectedEmail"]').selectOption('3');
    await page.waitForTimeout(500);
    await expect(page.locator('[name="subject"]')).toHaveValue('{EVENT_NAME} Group Registration Receipt TEST');
    await expect(page.locator('[name="email-bcc"]')).toHaveValue('TESTBBC');
    const iframe3Content = await page.frameLocator('iframe').locator('body').textContent();
    expect(iframe3Content).toContain('{EVENT_NAME} TEST');
    expect(iframe3Content).toContain('Welcome to {EVENT_NAME}');
    expect(iframe3Content).toContain('TEST');

    // Template 4
    await page.locator('select[name="selectedEmail"]').selectOption('4');
    await page.waitForTimeout(500);
    await expect(page.locator('[name="subject"]')).toHaveValue('{EVENT_NAME} Exhibitor Welcome TEST');
    await expect(page.locator('[name="email-bcc"]')).toHaveValue('TESTBBC');
    const iframe4Content = await page.frameLocator('iframe').locator('body').textContent();
    expect(iframe4Content).toContain('{EVENT_NAME} TEST');
    expect(iframe4Content).toContain('Welcome to {EVENT_NAME}');
    expect(iframe4Content).toContain('TEST');

    // Template 5
    await page.locator('select[name="selectedEmail"]').selectOption('5');
    await page.waitForTimeout(500);
    await expect(page.locator('[name="subject"]')).toHaveValue('{EVENT_NAME} Group Confirmation TEST');
    await expect(page.locator('[name="email-bcc"]')).toHaveValue('TESTBBC');
    const iframe5Content = await page.frameLocator('iframe').locator('body').textContent();
    expect(iframe5Content).toContain('{EVENT_NAME} TEST');
    expect(iframe5Content).toContain('Welcome to {EVENT_NAME}');
    expect(iframe5Content).toContain('TEST');

    // Template 7
    await page.locator('select[name="selectedEmail"]').selectOption('7');
    await page.waitForTimeout(500);
    await expect(page.locator('[name="subject"]')).toHaveValue('Log back into your registration for {EVENT_NAME} TEST');
    await expect(page.locator('[name="email-bcc"]')).toHaveValue('TESTBBC');
    const iframe7Content = await page.frameLocator('iframe').locator('body').textContent();
    expect(iframe7Content).toContain('{EVENT_NAME} TEST');
    expect(iframe7Content).toContain('Access your registration for {EVENT_NAME}');
    expect(iframe7Content).toContain('TEST');

    // Template 8
    await page.locator('select[name="selectedEmail"]').selectOption('8');
    await page.waitForTimeout(500);
    await expect(page.locator('[name="subject"]')).toHaveValue('Registration access code for {EVENT_NAME} TEST');
    await expect(page.locator('[name="email-bcc"]')).toHaveValue('TESTBBC');
    const iframe8Content = await page.frameLocator('iframe').locator('body').textContent();
    expect(iframe8Content).toContain('{EVENT_NAME} TEST');
    expect(iframe8Content).toContain('Access your registration for {EVENT_NAME}');
    expect(iframe8Content).toContain('TEST');
  });

  test('edit confirmation template for lead retrieval', { tag: '@LeadRetrieval' }, async ({ page }) => {
    // ACT - Using more specific selectors for the comboboxes
    // Select template 1 using the specific name attribute
    await page.locator('select[name="selectedEmail"]').selectOption('1');
    await page.waitForTimeout(500);
    await page.locator('[name="subject"]').click();
    await page.locator('[name="subject"]').fill('{EVENT_NAME} Registration Confirmation Subject TEST');

    // Use a method that triggers change events in the editor
    await page
      .frameLocator('iframe')
      .locator('body')
      .evaluate(body => {
        // Set content
        body.innerHTML =
          ' <div> {EVENT_NAME} TEST</div><div>Welcome to {EVENT_NAME}. TEST</div><div>Here are the details about your registration</div><div>{SUMMARY_TABLE}<br>{PAYMENT_TABLE}<br>{PAYMENT_STATUS}</div><div>Log in</div><div>Conf. Number: {CONFIRMATION_NUMBER}</div><div>{BARCODE}</div><div>{LEAD_RETRIEVAL_LICENSES}</div><div>© {EVENT_NAME}</div>';

        // Create and dispatch input event to simulate user input
        const inputEvent = new Event('input', { bubbles: true });
        body.dispatchEvent(inputEvent);

        // Create and dispatch change event
        const changeEvent = new Event('change', { bubbles: true });
        body.dispatchEvent(changeEvent);
      });
    await page.getByRole('button', { name: ' Save' }).click();
    await page.waitForTimeout(1000); // Give more time for save to complete
  });
});
