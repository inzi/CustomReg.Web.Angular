import { test, expect, type Page } from '@playwright/test';
import { TestConfig } from '../shared/test-config';
import path from 'node:path';
import menuHelper from '../../menuHelper';
const fs = require('fs');

const authFile = 'playwright/.auth/user.json';

test.use({
  viewport: {
    height: 1080,
    width: 1920,
  },
});

let config: TestConfig = new TestConfig();
let menuItem = 'Administration';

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

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);

  // Expands event menu
  // await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);

  // Navigate to Administration Users
  await page.getByRole('link', { name: ' Administration ' }).click();
  await page.getByRole('link', { name: ' Users' }).click();
});

test.afterEach(async ({ page }) => {
  // Go back to event dashboard to ensure "Giant\\UnitTest" is visible if it exists
  await page.waitForTimeout(2000);
  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);

  await menuHelper.loginAsAdminUser(page);
});

test.describe.skip('Users', { tag: '@regression' }, () => {
  test('create unit test user', async ({ page }) => {
    // ARRANGE Navigate to Administration Users

    // ACT Create unit test user
    await page.getByRole('button', { name: ' Create new user' }).click();

    // Fill in the user details
    await page.getByTestId('Name').click();
    await page.getByTestId('Name').fill('UnitTest');
    await page.getByTestId('Surname').click();
    await page.getByTestId('Surname').fill('Unit');
    await page.getByTestId('EmailAddress').click();
    await page.getByTestId('EmailAddress').fill('unit@test.org');
    await page.getByTestId('PhoneNumber').click();
    await page.getByTestId('PhoneNumber').fill('6549871230');
    await page.getByTestId('UserName').click();
    await page.getByTestId('UserName').fill('UnitTest');
    await page.locator('label').filter({ hasText: 'Set random password.' }).locator('span').click();
    await page.getByTestId('Password').click();
    await page.getByTestId('Password').fill('UnitTestPassword');
    await page.getByTestId('PasswordRepeat').click();
    await page.getByTestId('PasswordRepeat').fill('UnitTestPassword');
    await page.locator('label').filter({ hasText: 'Should change password on' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Should change password on' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Send activation email.' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Send activation email.' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Active' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Active' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Lockout enabled' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Lockout enabled' }).locator('span').click();

    // Set user roles
    await page.getByTestId('kt_wrapper').getByRole('link', { name: 'Roles' }).click();
    await page.locator('label').filter({ hasText: 'report' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'report' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Read Only' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Read Only' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Event Manager' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Event Manager' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Event Manager' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Admin' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Admin' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'Admin' }).locator('span').click();

    // Set organization unit and save
    await page.getByTestId('kt_wrapper').getByRole('link', { name: 'Organization Units' }).click();
    await page.getByTestId('OrganizationUnitsTreeFilter').click();
    await page.getByTestId('OrganizationUnitsTreeFilter').fill('Giant');
    await page
      .locator('div')
      .filter({ hasText: /^Giant Corp$/ })
      .locator('div')
      .nth(1)
      .click();
    await page.getByRole('button', { name: ' Save' }).click();
    await page.waitForTimeout(600);

    // ASSERT Verify that the UnitTest user was created
    await page.getByRole('textbox', { name: 'Search...' }).first().click();
    await page.getByRole('textbox', { name: 'Search...' }).fill('UnitTest');
    await page.getByRole('button', { name: 'Search' }).click();
    await expect(page.getByText('User name UnitTest')).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Unit', exact: true })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'unit@test.org' })).toBeVisible();
  });

  test('Should send account activation email', async ({ page }) => {
    // get list of latest emails
    const newEmailList = await apiContext.get('/api/Messages?mailboxName=Default&sortColumn=receivedDate&sortIsDescending=true&page=1&pageSize=5');
    expect(newEmailList.ok()).toBeTruthy();
    let newEmails = await newEmailList.json();
    // find email for registrant
    let actualEmailSummary = newEmails.results.find((x: { deliveredTo: string }) => x.deliveredTo === 'unit@test.org');
    await expect(actualEmailSummary).not.toBeNull();
    await expect(actualEmailSummary.subject.includes('CustomReg account email activation')).toBeTruthy();
    // get email details
    const emailDetails = await apiContext.get('/api/Messages/' + actualEmailSummary.id);
    expect(emailDetails.ok()).toBeTruthy();
    let actualDetails = await emailDetails.json();
    // find smtp header and check email type
    let smtpHeader = actualDetails.headers.find((x: { name: string }) => x.name === 'X-SMTPAPI');
    expect(smtpHeader).not.toBeNull();
    expect(smtpHeader.value.includes('GenericSecurityEmail')).toBeTruthy();
    // get email content
    const email = await apiContext.get('/api/Messages/' + actualEmailSummary.id + '/html');
    expect(email.ok()).toBeTruthy();
    let emailContent = await email.json();
    // check values sent in email
    await expect(emailContent.includes('UnitTest Unit')).toBeTruthy();
    await expect(emailContent.includes('Giant')).toBeTruthy();
    await expect(emailContent.includes('UnitTestPassword')).toBeTruthy();
  });

  test('advanced search filters', async ({ page }) => {
    // ARRANGE Navigate to Administration Users

    // ACT Set advanced search filters
    await page.getByText('Show advanced filters').click();

    // Set Filter by Permission to Subscriptions
    await page.locator('permission-combo').getByRole('combobox').selectOption('Pages.Administration.Tenant.SubscriptionManagement');
    await page.getByRole('button', { name: ' Refresh' }).click();
    await expect(page.getByText('User name UnitTest')).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Unit', exact: true })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'unit@test.org' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'tt2' })).not.toBeVisible();
    await expect(page.getByRole('cell', { name: 'test2', exact: true })).not.toBeVisible();
    await expect(page.getByRole('cell', { name: 'rtest2' })).not.toBeVisible();
    await expect(page.getByRole('cell', { name: 'non@none.com' })).not.toBeVisible();
    await page.waitForTimeout(500);

    // Add additional role filter
    await page.locator('label').filter({ hasText: 'Only locked users' }).locator('span').click();
    await page.getByRole('button', { name: ' Refresh' }).click();
    await expect(page.getByTestId('kt_wrapper').locator('ng-component')).toContainText('No data');

    await page.locator('label').filter({ hasText: 'Only locked users' }).locator('span').click();
    await page.locator('role-combo').getByRole('combobox').selectOption('37');
    await page.getByRole('button', { name: ' Refresh' }).click();
    await page.waitForTimeout(500);

    // ASSERT Check that only proper users are visible and that UnitTest user is not visible
    await expect(page.getByText('User name UnitTest')).not.toBeVisible();
    await expect(page.getByRole('cell', { name: 'Unit', exact: true })).not.toBeVisible();
    await expect(page.getByRole('cell', { name: 'unit@test.org' })).not.toBeVisible();
    await expect(page.getByRole('cell', { name: 'jim.lavin' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Jim', exact: true })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Lavin', exact: true })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'jim@customreg.com' })).toBeVisible();
  });

  test('make unit test user read only', async ({ page }) => {
    // ARRANGE Wait for table to populate
    await expect(page.getByText('User name admin')).toBeVisible();

    // ACT Set User Permissions to only be able to see pages. Not edit anything.
    await page.getByRole('textbox', { name: 'Search...' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).fill('UnitTest');
    await page.getByRole('button', { name: 'Search' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Actions ' }).click();
    await page.getByRole('link', { name: 'Edit' }).click();
    await page.getByTestId('kt_wrapper').getByRole('link', { name: 'Roles' }).click();
    await page.locator('label').filter({ hasText: 'Admin' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'report' }).locator('span').click();
    await page.getByRole('button', { name: ' Save' }).click();
    await page.getByRole('button', { name: ' Actions ' }).click();
    await page.getByRole('link', { name: 'Permissions' }).click();
    await page
      .locator('div')
      .filter({ hasText: /^Pages$/ })
      .locator('span')
      .nth(1)
      .click();
    await page
      .locator('div')
      .filter({ hasText: /^Pages$/ })
      .locator('div')
      .nth(1)
      .click();
    await page.locator('.ui-treenode-children > p-treenode > li > ul > p-treenode > .ui-treenode > .ui-treenode-content > .ui-chkbox > .ui-chkbox-box > .ui-chkbox-icon').first().click();
    await page.locator('p-treenode:nth-child(2) > .ui-treenode > .ui-treenode-content > .ui-chkbox > .ui-chkbox-box > .ui-chkbox-icon').first().click();
    await page.getByRole('treeitem', { name: '  [Mobile app]' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Changing texts' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Creating new language' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Deleting language' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Editing language' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  [Managing events]' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Managing members' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Managing organization tree' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Creating new role' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Deleting role' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Editing role' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Creating new user' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Deleting user' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Login for users' }).locator('span').nth(1).click();
    await page.locator('p-treenode:nth-child(4) > li > ul > p-treenode:nth-child(2) > li > ul > p-treenode > .ui-treenode > .ui-treenode-content > .ui-chkbox > .ui-chkbox-box > .ui-chkbox-icon').first().click();
    await page.getByRole('treeitem', { name: '  Can Always Print' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Create Attendee' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Delete Attendee' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Attendee Details' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Add Payment' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Void and Refund Payment' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Add Product' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Product', exact: true }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Full Pricing Control' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  View Registrants Total' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  View Sales Total' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Add Exhibiting Company' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Bulk Export' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Bulk Import' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Bulk Send Welcome Email' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Delete Exhibiting Company' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Allotments' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Exhibiting Company' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Email Logs' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Send Welcome Email' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Abandonments' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  By Selection' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Cancellations' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Full Export' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Revenue', exact: true }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Demographics Report' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Geographic Report' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Promo Codes Report' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Revenue Report' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Sales Report' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Demographics' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Email Templates' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Build' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Copy Form' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Create Form' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Delete Form' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Design', exact: true }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit', exact: true }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Form Scripting' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Preview' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Maximum Capacity' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Members' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Application Fee' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Payment Gateway' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  View Payment Credentials' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Bulk Print' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  [Edit barcode]' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Assign Tickets' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Create Tickets' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Design Tickets' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Variables' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Products' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  [Edit promo codes]' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Copy Event' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Create New Event' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Delete Event' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Event' }).locator('span').nth(1).click();
    await page.getByRole('button', { name: ' Save' }).click();
  });

  test('check read only dashboard', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);
    // Check Dashboard Page
    await page.getByRole('link', { name: ' Dashboard' }).click();
    await expect(page.getByTestId('TenantDashboard').getByRole('paragraph')).toContainText('Welcome to your CustomReg Backend!');
  });

  test('check read only events', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    // Check events page features
    await page.getByRole('link', { name: ' Events' }).click();
    await expect(page.getByRole('button', { name: ' Create New Event' })).not.toBeVisible();
    await expect(page.getByText('Edit')).not.toBeVisible();
    await expect(page.getByText('Copy')).not.toBeVisible();
    await expect(page.getByTestId('kt_wrapper').getByText('Delete')).not.toBeVisible();
  });

  test('check read only event dashboard', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);

    // Check Event Dashboard Page
    await expect(page.getByRole('heading', { name: 'Total Registrants' })).not.toBeVisible();
    await expect(page.getByRole('heading', { name: 'Total Sales' })).not.toBeVisible();
  });

  test('check read only event attendees', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);

    // Check Attendees Page
    await page.getByRole('link', { name: ' Attendees' }).click();
    await expect(page.getByRole('button', { name: ' Excel operations ' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Add New Attendee' })).not.toBeVisible();
    await page.locator('td').first().click();
    await page.getByRole('button', { name: ' SelectPrinter' }).click();
    await page.getByTestId('tab1').getByRole('textbox').first().click();
    await page.getByTestId('tab1').getByRole('textbox').first().fill('192.168.1.1');
    await page.getByTestId('tab1').getByRole('textbox').nth(2).click();
    await page.getByTestId('tab1').getByRole('textbox').nth(2).fill('192.168.1.1');
    await page.getByRole('button', { name: ' Save' }).click();
    await page.getByTestId('button-basic').click();
    await expect(page.getByRole('link', { name: ' Edit' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: ' Clone' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: ' Add Guest' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: ' Delete' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: '' }).first()).not.toBeVisible();
    await expect(page.locator('registrant-manage-products').getByRole('button', { name: '' })).not.toBeVisible();
    await expect(page.locator('registrant-manage-products').getByRole('button', { name: '' })).not.toBeVisible();
    await page.getByRole('row', { name: ' CC Purchase $' }).locator('a').click();
    await expect(page.getByText('Void')).not.toBeVisible();
    await expect(page.getByText('Refund Full Amount - Fees')).not.toBeVisible();
    await expect(page.getByText('Refund Partial Amount')).not.toBeVisible();
    await expect(page.getByText('Recharge Card')).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'Pay' })).not.toBeVisible();
  });

  test('check read only event attendee groups', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);

    // Check Attendee Groups Page
    await page.getByRole('link', { name: ' Attendee Groups' }).click();
    await expect(page.locator('app-attendee-groups')).toContainText('Attendee Groups');
  });

  test('check read only event exhibitors', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);

    // Check Exhibitors Page
    await page.getByRole('link', { name: ' Exhibitors' }).click();
    await page.waitForTimeout(500);
    await expect(page.getByRole('button', { name: ' Add Exhibiting Company' })).not.toBeVisible();
    await page.waitForTimeout(500);
    await expect(page.getByRole('button', { name: '' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Delete' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'BulkEdit' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'Bulk Send Welcome Email' })).not.toBeVisible();
    await expect(page.getByText('Email Logs')).not.toBeVisible();
  });

  test('check read only disabled event reports', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);

    // Check Reports Category
    await expect(page.getByRole('link', { name: ' Reports ' })).not.toBeVisible();
  });

  test('check read only disabled event exports', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);

    // Check Exports Category
    await expect(page.getByRole('link', { name: ' Exports ' })).not.toBeVisible();
  });

  test('check read only marketing', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);

    // Check Marketing Page
    await page.getByRole('link', { name: ' Marketing' }).click();
    await expect(page.locator('h3')).toContainText('Marketing');
  });

  test('check read only event general settings', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);
    await page.getByRole('link', { name: ' Event Settings ' }).click();

    // Check General Settings Page
    await page.getByRole('link', { name: ' General Settings' }).click();
    await expect(page.locator('general-settings')).toContainText('General');
  });

  test('check read only event payment settings', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);
    await page.getByRole('link', { name: ' Event Settings ' }).click();

    // Check Payment Page
    await page.getByRole('link', { name: ' Payment' }).click();
    await expect(page.locator('div').filter({ hasText: /^Show Credentials$/ })).not.toBeVisible();
    await expect(page.getByRole('heading', { name: 'Payment Gateway' })).not.toBeVisible();
    await expect(page.locator('.col-lg-3 > .kt-portlet > .kt-portlet__head')).not.toBeVisible();
  });

  test('check read only event products settings', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);
    await page.getByRole('link', { name: ' Event Settings ' }).click();

    // Check Products Page
    await page.getByRole('link', { name: ' Products' }).click();
    await expect(page.getByRole('button', { name: ' Pricing Periods' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Toggle Advanced Options' })).not.toBeVisible();
    await expect(page.getByRole('cell', { name: '   Move Up' }).getByRole('button').first()).not.toBeVisible();
    await expect(page.getByRole('cell', { name: '   Move Down' }).getByRole('button').nth(1)).not.toBeVisible();
    await expect(page.locator('tr:nth-child(2) > td > button:nth-child(3)').first()).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Add Package' })).not.toBeVisible();
    await expect(page.getByRole('cell', { name: '   Move Up' }).getByRole('button').first()).not.toBeVisible();
    await expect(page.getByRole('cell', { name: '   Move Down' }).getByRole('button').nth(1)).not.toBeVisible();
    await expect(page.locator('div:nth-child(2) > .kt-portlet__body > .kt-section > .kt-section__content > .kt-form > .table-responsive > .table > tbody > tr:nth-child(2) > td > button:nth-child(3)')).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Add Selection' })).not.toBeVisible();
    await expect(page.locator('.form-control').first()).toBeDisabled();
    await expect(page.locator('table').filter({ hasText: 'Selection Name Quantity Per' }).getByRole('textbox').first()).toBeDisabled();
  });

  test('check read only event inventory settings', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);
    await page.getByRole('link', { name: ' Event Settings ' }).click();

    // Check Inventory Page
    await page.getByRole('link', { name: ' Inventory' }).click();
    await expect(page.getByRole('button', { name: 'Edit' })).not.toBeVisible();
  });

  test('check read only event promo codes settings', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);
    await page.getByRole('link', { name: ' Event Settings ' }).click();

    // Check Promo Codes Page
    await page.getByRole('link', { name: ' Promo Codes' }).click();
    await expect(page.getByTestId('products')).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Export to excel' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Add or Edit Code' })).not.toBeVisible();
  });

  test('check read only event members settings', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);
    await page.getByRole('link', { name: ' Event Settings ' }).click();

    // Check Members Page
    await page.getByRole('link', { name: ' Members' }).click();
    await expect(page.getByRole('button', { name: ' Edit' })).not.toBeVisible();
  });

  test('check read only event demographics settings', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);
    await page.getByRole('link', { name: ' Event Settings ' }).click();

    // Check Demographics Page
    await page.getByRole('link', { name: ' Demographics' }).click();
    await expect(page.getByRole('button', { name: ' Edit' })).not.toBeVisible();
  });

  test('check read only event forms settings', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);
    await page.getByRole('link', { name: ' Event Settings ' }).click();

    // Check Forms Page
    await page.getByRole('link', { name: ' Forms' }).click();
    await expect(page.getByRole('button', { name: 'New Form ' })).not.toBeVisible();
    await expect(page.getByRole('heading', { name: 'Online Registration Edit' }).getByRole('button')).not.toBeVisible();
    await expect(page.locator('.card-link').first()).not.toBeVisible();
    await expect(page.locator('a:nth-child(5)').first()).not.toBeVisible();
    await expect(page.locator('a:nth-child(6)').first()).not.toBeVisible();
    // Edit Permissions so that permissions under edit button can be tested
    await page.getByRole('link', { name: ' Administration ' }).click();
    await page.getByRole('link', { name: ' Users' }).click();
    await expect(page.getByText('User name admin')).toBeVisible();
    await page.getByRole('textbox', { name: 'Search...' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).fill('UnitTest');
    await page.getByRole('button', { name: 'Search' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Actions ' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('link', { name: 'Permissions' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('treeitem', { name: ' Edit', exact: true }).locator('div').nth(2).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Save' }).click();
    await page.getByRole('link', { name: ' Events' }).click();
    await page.reload();
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);
    await page.getByRole('link', { name: ' Event Settings ' }).click();
    await page.getByRole('link', { name: ' Forms' }).click();
    await page.getByRole('heading', { name: 'Online Registration Edit' }).getByRole('button').click();

    // Finish checking permissions
    await expect(page.getByRole('button', { name: 'Manage ' })).not.toBeVisible();
  });

  test('check read only event email settings', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);
    await page.getByRole('link', { name: ' Event Settings ' }).click();

    // Check Email Page
    await page.getByRole('link', { name: ' Email' }).click();
    await page.getByRole('combobox').selectOption('1');
    await expect(page.getByRole('button', { name: ' Save' })).not.toBeVisible();
    await expect(page.locator('input[name="subject"]')).toBeDisabled();
    await expect(page.locator('input[name="email-bcc"]')).toBeDisabled();
  });

  test('check read only event printing settings', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);
    await page.getByRole('link', { name: ' Event Settings ' }).click();

    // Check Printing Page
    await page.getByRole('link', { name: ' Printing' }).click();
    await page.getByRole('link', { name: 'Barcode' }).click();
    await expect(page.getByRole('link', { name: 'Assign Tickets' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: 'Design Tickets' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Bulk Print' })).not.toBeVisible();
    await page.getByRole('button', { name: ' Save' }).first().click();
    await expect(page.getByLabel('Required permissions are not')).toBeVisible();
    await page.getByRole('button', { name: 'Ok' }).click();
    await page.getByRole('button', { name: ' Save' }).nth(1).click();
    await expect(page.getByLabel('Required permissions are not')).toBeVisible();
    await page.getByRole('button', { name: 'Ok' }).click();
    await page.getByRole('link', { name: 'Variables' }).click();
    await expect(page.getByLabel('Required permissions are not')).toBeVisible();
    await page.getByRole('button', { name: 'Ok' }).click();
  });

  test('check read only event integration settings', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);
    await page.getByRole('link', { name: ' Event Settings ' }).click();

    // Check Integration Settings Page
    await page.getByRole('link', { name: ' Integration Settings' }).click();
  });

  test('check read only event OnSite settings', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);
    await page.getByRole('link', { name: ' Event Settings ' }).click();

    // Check OnSite Page
    await expect(page.getByRole('link', { name: ' OnSite' })).toBeVisible();
  });

  test('check read only administration organization units', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);

    // Check Administration Category
    await page.getByRole('link', { name: ' Administration ' }).click();

    // Check Organization Units Page
    await page.getByRole('link', { name: ' Organization Units' }).click();
    await page.waitForTimeout(500);
    await expect(page.getByRole('button', { name: ' Add root unit' })).not.toBeVisible();
    await page.waitForTimeout(500);
    await page.getByRole('treeitem', { name: '  Giant Corp' }).locator('span').first().click();
    await page.waitForTimeout(500);
    await page.getByText('NCN').click({
      button: 'right',
    });
    await page.waitForTimeout(500);
    await expect(page.getByRole('link', { name: 'Edit' })).toHaveClass(/disabled/);
    await expect(page.getByRole('link', { name: 'Add sub-unit' })).toHaveClass(/disabled/);
    await expect(page.getByRole('link', { name: 'Delete' })).toHaveClass(/disabled/);
    await page.getByRole('link', { name: 'History' }).click();
    await expect(page.getByRole('cell', { name: 'Created' })).toBeVisible();
    await page.getByRole('dialog').getByText('Close').click();
    await page.waitForTimeout(500);
    await page.getByText('NCN', { exact: true }).click();
    await page.waitForTimeout(500);
    await expect(page.getByRole('button', { name: ' Add member' })).not.toBeVisible();
    await expect(page.getByRole('row', { name: 'Delete UnitTest' }).getByRole('button')).not.toBeVisible();
    await page.getByTestId('kt_wrapper').getByRole('link', { name: 'Events' }).click();
    await expect(page.getByRole('button', { name: ' AddEvent' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'Delete' })).not.toBeVisible();
  });

  test('check read only administration roles', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);

    // Check Administration Category
    await page.getByRole('link', { name: ' Administration ' }).click();

    // Check Roles Page
    await page.getByRole('link', { name: ' Events' }).click();
    await page.getByRole('link', { name: ' Administration ' }).click();
    await page.getByRole('link', { name: ' Roles' }).click();
    await expect(page.getByRole('button', { name: ' Create new role' })).not.toBeVisible();
    await expect(page.getByRole('row', { name: ' Actions  Admin Static 01/16/' }).getByRole('button')).not.toBeVisible();
  });

  test('check read only administration languages', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);

    // Check Administration Category
    await page.getByRole('link', { name: ' Administration ' }).click();

    // Check Languages Page
    await page.getByRole('link', { name: ' Languages' }).click();
    await page.getByRole('row', { name: ' Actions  English (Default' }).getByRole('button').click();
    await expect(page.getByRole('link', { name: 'Change texts' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: 'Set as default language' })).not.toBeVisible();
    await expect(page.getByTestId('kt_wrapper').getByRole('link', { name: 'Edit' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: 'Delete' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Create new language' })).not.toBeVisible();
  });

  test('check read only administration audit logs', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);

    // Check Administration Category
    await page.getByRole('link', { name: ' Administration ' }).click();

    // Check Audit Logs Page
    await page.getByRole('link', { name: ' Audit logs' }).click();
    await expect(page.locator('h3')).toContainText('Audit logs');
  });

  test('check read only administration subscription', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);

    // Check Administration Category
    await page.getByRole('link', { name: ' Administration ' }).click();

    // Check Supscription Page
    await page.getByRole('link', { name: ' Subscription' }).click();
    await expect(page.getByTestId('kt_wrapper').getByRole('list')).toContainText('Subscription information');
    await expect(page.getByTestId('kt_wrapper').locator('form')).toContainText('Edition');
  });

  test('check read only administration visual settings', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);

    // Check Administration Category
    await page.getByRole('link', { name: ' Administration ' }).click();

    // Check Visual Settings Page
    await page.getByRole('link', { name: ' Visual Settings' }).click();
    await expect(page.locator('h3')).toContainText('Visual Settings');
  });

  test('check read only administration settings', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);

    // Check Administration Category
    await page.getByRole('link', { name: ' Administration ' }).click();

    // Check Settings Page
    await page.getByRole('link', { name: ' Settings' }).click();
    await expect(page.getByTestId('kt_wrapper').locator('ng-component')).toContainText('Settings');
    await expect(page.getByTestId('kt_wrapper').locator('ng-component')).toContainText('Show and change application settings.');
    await expect(page.getByRole('button', { name: ' Save all' })).toBeVisible();
  });

  test('check read only administration users', async ({ page }) => {
    // Sign into the new user
    await menuHelper.loginAsUnitTestUser(page);

    await page.waitForTimeout(2000);

    // Check Administration Category
    await page.getByRole('link', { name: ' Administration ' }).click();

    // Check Users Page
    await page.getByRole('link', { name: ' Users' }).click();
    await expect(page.getByText('User name admin')).toBeVisible();
    await page.getByRole('textbox', { name: 'Search...' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).fill('UnitTest');
    await page.getByRole('button', { name: 'Search' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Actions ' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('link', { name: 'Permissions' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('dialog').getByPlaceholder('Search...').click();
    await page.getByRole('dialog').getByPlaceholder('Search...').fill('Changing permissions');
    await page.getByRole('treeitem', { name: '  Changing permissions' }).locator('span').nth(1).click();
    await page.getByRole('dialog').getByPlaceholder('Search...').click();
    await page.getByRole('dialog').getByPlaceholder('Search...').fill('Editing user');
    await page.getByRole('treeitem', { name: '  Editing user' }).locator('span').nth(1).click();
    await page.getByRole('button', { name: ' Save' }).click();
    await page.reload();
    await page.getByRole('textbox', { name: 'Search...' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).fill('UnitTest');
    await page.getByRole('button', { name: 'Search' }).click();
    await page.getByRole('button', { name: ' Excel operations ' }).click();
    await expect(page.getByRole('link', { name: 'Import from excel' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Create new user' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Actions ' })).not.toBeVisible();
  });

  // This test is all of the read only tests in one test
  /*test.skip('read only user', async ({ page }) => {
    // THESE REPLACE EDIT PERMISSIONS SECTION OF THE ORIGINAL EDIT USERS AND PERMISSIONS TEST
    // Set a longer timeout for this specific test
    // test.setTimeout(300000); // 5 minutes timeout

    // Read only as in the user can see all pages but not edit anything that is able to be disabled
    // There shouldn't be any menus disabled, just editing features
    // ARRANGE Wait for table to populate
    await expect(page.getByText('User name admin')).toBeVisible();

    // ACT Set User Permissions to only be able to see pages. Not edit anything.
    await page.getByRole('textbox', { name: 'Search...' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).fill('UnitTest');
    await page.getByRole('button', { name: 'Search' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Actions ' }).click();
    await page.getByRole('link', { name: 'Edit' }).click();
    await page.getByTestId('kt_wrapper').getByRole('link', { name: 'Roles' }).click();
    await page.locator('label').filter({ hasText: 'Admin' }).locator('span').click();
    await page.locator('label').filter({ hasText: 'report' }).locator('span').click();
    await page.getByRole('button', { name: ' Save' }).click();
    await page.getByRole('button', { name: ' Actions ' }).click();
    await page.getByRole('link', { name: 'Permissions' }).click();
    await page
      .locator('div')
      .filter({ hasText: /^Pages$/ })
      .locator('span')
      .nth(1)
      .click();
    await page
      .locator('div')
      .filter({ hasText: /^Pages$/ })
      .locator('div')
      .nth(1)
      .click();
    await page.locator('.ui-treenode-children > p-treenode > li > ul > p-treenode > .ui-treenode > .ui-treenode-content > .ui-chkbox > .ui-chkbox-box > .ui-chkbox-icon').first().click();
    await page.locator('p-treenode:nth-child(2) > .ui-treenode > .ui-treenode-content > .ui-chkbox > .ui-chkbox-box > .ui-chkbox-icon').first().click();
    await page.getByRole('treeitem', { name: '  [Mobile app]' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Changing texts' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Creating new language' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Deleting language' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Editing language' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  [Managing events]' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Managing members' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Managing organization tree' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Creating new role' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Deleting role' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Editing role' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Creating new user' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Deleting user' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Login for users' }).locator('span').nth(1).click();
    await page.locator('p-treenode:nth-child(4) > li > ul > p-treenode:nth-child(2) > li > ul > p-treenode > .ui-treenode > .ui-treenode-content > .ui-chkbox > .ui-chkbox-box > .ui-chkbox-icon').first().click();
    await page.getByRole('treeitem', { name: '  Can Always Print' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Create Attendee' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Delete Attendee' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Attendee Details' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Add Payment' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Void and Refund Payment' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Add Product' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Product', exact: true }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Full Pricing Control' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  View Registrants Total' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  View Sales Total' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Add Exhibiting Company' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Bulk Export' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Bulk Import' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Bulk Send Welcome Email' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Delete Exhibiting Company' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Allotments' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Exhibiting Company' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Email Logs' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Send Welcome Email' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Abandonments' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  By Selection' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Cancellations' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Full Export' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Revenue', exact: true }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Demographics Report' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Geographic Report' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Promo Codes Report' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Revenue Report' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Sales Report' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Demographics' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Email Templates' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Build' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Copy Form' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Create Form' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Delete Form' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Design', exact: true }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit', exact: true }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Form Scripting' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Preview' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Maximum Capacity' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Members' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Application Fee' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Payment Gateway' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  View Payment Credentials' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Bulk Print' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  [Edit barcode]' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Assign Tickets' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Create Tickets' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Design Tickets' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Variables' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Products' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  [Edit promo codes]' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Copy Event' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Create New Event' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Delete Event' }).locator('span').nth(1).click();
    await page.getByRole('treeitem', { name: '  Edit Event' }).locator('span').nth(1).click();
    await page.getByRole('button', { name: ' Save' }).click();

    // Verify that the enabled/disabled features are in line with the set permissions
    // Sign into the new user
    await page.getByTestId('kt_header').locator('div').filter({ hasText: 'Giant\\admin' }).nth(3).click();
    await page.getByRole('link', { name: ' Back to my account ' }).click();
    await page.getByRole('link', { name: ' Clients' }).click();
    await page.getByRole('row', { name: ' Actions  Giant The Giant' }).getByRole('button').click();
    await page.getByRole('link', { name: 'Login as this client' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).fill('UnitTest');
    await page.getByRole('dialog').getByRole('button', { name: 'Search' }).click();
    await page.getByRole('row', { name: 'Select UnitTest Unit' }).getByRole('button').click();

    // Check Dashboard Page
    await page.getByRole('link', { name: ' Dashboard' }).click();
    await expect(page.getByTestId('TenantDashboard').getByRole('paragraph')).toContainText('Welcome to your CustomReg Backend!');

    // Check events page features
    await page.getByRole('link', { name: ' Events' }).click();
    // await page.getByRole('heading', { name: 'Reservation Test' }).click();
    await expect(page.getByRole('button', { name: ' Create New Event' })).not.toBeVisible();
    await expect(page.getByText('Edit')).not.toBeVisible();
    await expect(page.getByText('Copy')).not.toBeVisible();
    await expect(page.getByTestId('kt_wrapper').getByText('Delete')).not.toBeVisible();

    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);

    // Check Dashboard Page
    await expect(page.getByRole('heading', { name: 'Total Registrants' })).not.toBeVisible();
    await expect(page.getByRole('heading', { name: 'Total Sales' })).not.toBeVisible();

    // Check Attendees Page
    await page.getByRole('link', { name: ' Attendees' }).click();
    await expect(page.getByRole('button', { name: ' Excel operations ' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Add New Attendee' })).not.toBeVisible();
    await page.locator('td').first().click();
    await page.getByRole('button', { name: ' SelectPrinter' }).click();
    await page.getByTestId('tab1').getByRole('textbox').first().click();
    await page.getByTestId('tab1').getByRole('textbox').first().fill('192.168.1.1');
    await page.getByTestId('tab1').getByRole('textbox').nth(2).click();
    await page.getByTestId('tab1').getByRole('textbox').nth(2).fill('192.168.1.1');
    await page.getByRole('button', { name: ' Save' }).click();
    await page.getByTestId('button-basic').click();
    await expect(page.getByRole('link', { name: ' Edit' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: ' Clone' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: ' Add Guest' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: ' Delete' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: '' }).first()).not.toBeVisible();
    await expect(page.locator('registrant-manage-products').getByRole('button', { name: '' })).not.toBeVisible();
    await expect(page.locator('registrant-manage-products').getByRole('button', { name: '' })).not.toBeVisible();
    await page.getByRole('row', { name: ' CC Purchase $' }).locator('a').click();
    await expect(page.getByText('Void')).not.toBeVisible();
    await expect(page.getByText('Refund Full Amount - Fees')).not.toBeVisible();
    await expect(page.getByText('Refund Partial Amount')).not.toBeVisible();
    await expect(page.getByText('Recharge Card')).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'Pay' })).not.toBeVisible();

    // Check Attendee Groups Page
    await page.getByRole('link', { name: ' Attendee Groups' }).click();
    await expect(page.locator('app-attendee-groups')).toContainText('Attendee Groups');

    // Check Exhibitors Page
    await page.getByRole('link', { name: ' Exhibitors' }).click();
    await page.waitForTimeout(500);
    await expect(page.getByRole('button', { name: ' Add Exhibiting Company' })).not.toBeVisible();
    await page.waitForTimeout(500);
    await page.getByRole('cell', { name: 'Epic Widgets, Inc.' }).click();
    await expect(page.getByRole('button', { name: '' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Delete' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'BulkEdit' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'Bulk Send Welcome Email' })).not.toBeVisible();
    await expect(page.getByText('Email Logs')).not.toBeVisible();

    // Check Reports Category
    await expect(page.getByRole('link', { name: ' Reports ' })).not.toBeVisible();

    // Check Exports Category
    await expect(page.getByRole('link', { name: ' Exports ' })).not.toBeVisible();

    // Check Marketing Page
    await page.getByRole('link', { name: ' Marketing' }).click();
    await expect(page.locator('h3')).toContainText('Marketing');
    // await expect(page.frameLocator('iframe').locator('div')).toBeVisible();

    // Check Mobile App Category

    // Check Event Settings Category
    await page.getByRole('link', { name: ' Event Settings ' }).click();

    // Check General Settings Page
    await page.getByRole('link', { name: ' General Settings' }).click();
    await expect(page.locator('general-settings')).toContainText('General');

    // Check Payment Page
    await page.getByRole('link', { name: ' Payment' }).click();
    await expect(page.locator('div').filter({ hasText: /^Show Credentials$/ })).not.toBeVisible();
    await expect(page.getByRole('heading', { name: 'Payment Gateway' })).not.toBeVisible();
    await expect(page.locator('.col-lg-3 > .kt-portlet > .kt-portlet__head')).not.toBeVisible();

    // Check Products Page
    await page.getByRole('link', { name: ' Products' }).click();
    await expect(page.getByRole('button', { name: ' Pricing Periods' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Toggle Advanced Options' })).not.toBeVisible();
    await expect(page.getByRole('cell', { name: '   Move Up' }).getByRole('button').first()).not.toBeVisible();
    await expect(page.getByRole('cell', { name: '   Move Down' }).getByRole('button').nth(1)).not.toBeVisible();
    await expect(page.locator('tr:nth-child(2) > td > button:nth-child(3)').first()).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Add Package' })).not.toBeVisible();
    await expect(page.getByRole('cell', { name: '   Move Up' }).getByRole('button').first()).not.toBeVisible();
    await expect(page.getByRole('cell', { name: '   Move Down' }).getByRole('button').nth(1)).not.toBeVisible();
    await expect(page.locator('div:nth-child(2) > .kt-portlet__body > .kt-section > .kt-section__content > .kt-form > .table-responsive > .table > tbody > tr:nth-child(2) > td > button:nth-child(3)')).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Add Selection' })).not.toBeVisible();
    await expect(page.locator('.form-control').first()).toBeDisabled();
    await expect(page.locator('table').filter({ hasText: 'Selection Name Quantity Per' }).getByRole('textbox').first()).toBeDisabled();

    // Check Inventory Page
    await page.getByRole('link', { name: ' Inventory' }).click();
    await expect(page.getByRole('button', { name: 'Edit' })).not.toBeVisible();

    // Check Promo Codes Page
    await page.getByRole('link', { name: ' Promo Codes' }).click();
    await expect(page.getByTestId('products')).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Export to excel' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Add or Edit Code' })).not.toBeVisible();

    // Check Members Page
    await page.getByRole('link', { name: ' Members' }).click();
    await expect(page.getByRole('button', { name: ' Edit' })).not.toBeVisible();

    // Check Demographics Page
    await page.getByRole('link', { name: ' Demographics' }).click();
    await expect(page.getByRole('button', { name: ' Edit' })).not.toBeVisible();

    // Check Forms Page
    await page.getByRole('link', { name: ' Forms' }).click();
    await expect(page.getByRole('button', { name: 'New Form ' })).not.toBeVisible();
    await expect(page.getByRole('heading', { name: 'Online Registration Edit' }).getByRole('button')).not.toBeVisible();
    await expect(page.locator('.card-link').first()).not.toBeVisible();
    await expect(page.locator('a:nth-child(5)').first()).not.toBeVisible();
    await expect(page.locator('a:nth-child(6)').first()).not.toBeVisible();
    // Edit Permissions so that permissions under edit button can be tested
    await page.getByRole('link', { name: ' Administration ' }).click();
    await page.getByRole('link', { name: ' Users' }).click();
    await expect(page.getByText('User name admin')).toBeVisible();
    await page.getByRole('textbox', { name: 'Search...' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).fill('UnitTest');
    await page.getByRole('button', { name: 'Search' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Actions ' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('link', { name: 'Permissions' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('treeitem', { name: ' Edit', exact: true }).locator('div').nth(2).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Save' }).click();
    await page.getByRole('link', { name: ' Events' }).click();
    await page.reload();
    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);
    await page.getByRole('link', { name: ' Event Settings ' }).click();
    await page.getByRole('link', { name: ' Forms' }).click();
    await page.getByRole('heading', { name: 'Online Registration Edit' }).getByRole('button').click();
    // Finish checking permissions
    await expect(page.getByRole('button', { name: 'Manage ' })).not.toBeVisible();

    // Check Email Page
    await page.getByRole('link', { name: ' Email' }).click();
    await page.getByRole('combobox').selectOption('1');
    await expect(page.getByRole('button', { name: ' Save' })).not.toBeVisible();
    await expect(page.locator('input[name="subject"]')).toBeDisabled();
    await expect(page.locator('input[name="email-bcc"]')).toBeDisabled();

    // Check Printing Page
    await page.getByRole('link', { name: ' Printing' }).click();
    await page.getByRole('link', { name: 'Barcode' }).click();
    await expect(page.getByRole('link', { name: 'Assign Tickets' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: 'Design Tickets' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Bulk Print' })).not.toBeVisible();
    await page.getByRole('button', { name: ' Save' }).first().click();
    await expect(page.getByLabel('Required permissions are not')).toBeVisible();
    await page.getByRole('button', { name: 'Ok' }).click();
    await page.getByRole('button', { name: ' Save' }).nth(1).click();
    await expect(page.getByLabel('Required permissions are not')).toBeVisible();
    await page.getByRole('button', { name: 'Ok' }).click();
    await page.getByRole('link', { name: 'Variables' }).click();
    await expect(page.getByLabel('Required permissions are not')).toBeVisible();
    await page.getByRole('button', { name: 'Ok' }).click();

    // Check Integration Settings Page
    await page.getByRole('link', { name: ' Integration Settings' }).click();

    // Check OnSite Page
    await expect(page.getByRole('link', { name: ' OnSite' })).toBeVisible();

    // Check Administration Category
    await page.getByRole('link', { name: ' Administration ' }).click();
    // Check Organization Units Page
    await page.getByRole('link', { name: ' Organization Units' }).click();
    await page.waitForTimeout(500);
    await expect(page.getByRole('button', { name: ' Add root unit' })).not.toBeVisible();
    await page.waitForTimeout(500);
    await page.getByRole('treeitem', { name: '  Giant Corp 5 Members, 0' }).locator('span').first().click();
    await page.waitForTimeout(500);
    await page.getByText('NCN').click({
      button: 'right',
    });
    await page.waitForTimeout(500);
    await expect(page.getByRole('link', { name: 'Edit' })).toHaveClass(/disabled/);
    await expect(page.getByRole('link', { name: 'Add sub-unit' })).toHaveClass(/disabled/);
    await expect(page.getByRole('link', { name: 'Delete' })).toHaveClass(/disabled/);
    await page.getByRole('link', { name: 'History' }).click();
    await expect(page.getByRole('cell', { name: 'Created' })).toBeVisible();
    await page.getByRole('dialog').getByText('Close').click();
    await page.waitForTimeout(500);
    await page.getByText('NCN', { exact: true }).click();
    await page.waitForTimeout(500);
    await expect(page.getByRole('button', { name: ' Add member' })).not.toBeVisible();
    await expect(page.getByRole('row', { name: 'Delete UnitTest' }).getByRole('button')).not.toBeVisible();
    await page.getByTestId('kt_wrapper').getByRole('link', { name: 'Events' }).click();
    await expect(page.getByRole('button', { name: ' AddEvent' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'Delete' })).not.toBeVisible();

    // Check Roles Page
    await page.getByRole('link', { name: ' Events' }).click();
    await page.getByRole('link', { name: ' Administration ' }).click();
    await page.getByRole('link', { name: ' Roles' }).click();
    await expect(page.getByRole('button', { name: ' Create new role' })).not.toBeVisible();
    await expect(page.getByRole('row', { name: ' Actions  Admin Static 01/16/' }).getByRole('button')).not.toBeVisible();

    // Check Languages Page
    await page.getByRole('link', { name: ' Languages' }).click();
    await page.getByRole('row', { name: ' Actions  English (Default' }).getByRole('button').click();
    await expect(page.getByRole('link', { name: 'Change texts' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: 'Set as default language' })).not.toBeVisible();
    await expect(page.getByTestId('kt_wrapper').getByRole('link', { name: 'Edit' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: 'Delete' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Create new language' })).not.toBeVisible();

    // Check Audit Logs Page
    await page.getByRole('link', { name: ' Audit logs' }).click();
    await expect(page.locator('h3')).toContainText('Audit logs');

    // Check Supscription Page
    await page.getByRole('link', { name: ' Subscription' }).click();
    await expect(page.getByTestId('kt_wrapper').getByRole('list')).toContainText('Subscription information');
    await expect(page.getByTestId('kt_wrapper').locator('form')).toContainText('Edition');

    // Check Visual Settings Page
    await page.getByRole('link', { name: ' Visual Settings' }).click();
    await expect(page.locator('h3')).toContainText('Visual Settings');

    // Check Settings Page
    await page.getByRole('link', { name: ' Settings' }).click();
    await expect(page.getByTestId('kt_wrapper').locator('ng-component')).toContainText('Settings');
    await expect(page.getByTestId('kt_wrapper').locator('ng-component')).toContainText('Show and change application settings.');
    await expect(page.getByRole('button', { name: ' Save all' })).toBeVisible();

    // Check Users Page
    await page.getByRole('link', { name: ' Users' }).click();
    await expect(page.getByText('User name admin')).toBeVisible();
    await page.getByRole('textbox', { name: 'Search...' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).fill('UnitTest');
    await page.getByRole('button', { name: 'Search' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Actions ' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('link', { name: 'Permissions' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('dialog').getByPlaceholder('Search...').click();
    await page.getByRole('dialog').getByPlaceholder('Search...').fill('Changing permissions');
    await page.getByRole('treeitem', { name: '  Changing permissions' }).locator('span').nth(1).click();
    await page.getByRole('dialog').getByPlaceholder('Search...').click();
    await page.getByRole('dialog').getByPlaceholder('Search...').fill('Editing user');
    await page.getByRole('treeitem', { name: '  Editing user' }).locator('span').nth(1).click();
    await page.getByRole('button', { name: ' Save' }).click();
    await page.reload();
    await page.getByRole('textbox', { name: 'Search...' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).fill('UnitTest');
    await page.getByRole('button', { name: 'Search' }).click();
    await page.getByRole('button', { name: ' Excel operations ' }).click();
    await expect(page.getByRole('link', { name: 'Import from excel' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Create new user' })).not.toBeVisible();
    await expect(page.getByRole('button', { name: ' Actions ' })).not.toBeVisible();

    // Change back to admin user
    await page.getByTestId('kt_header').locator('div').filter({ hasText: 'Giant\\UnitTest' }).nth(3).click();
    await page.getByRole('link', { name: ' Back to my account ' }).click();
    await page.getByRole('link', { name: ' Clients' }).click();
    await page.getByRole('row', { name: ' Actions  Giant The Giant' }).getByRole('button').click();
    await page.getByRole('link', { name: 'Login as this client' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).fill('admin');
    await page.getByRole('dialog').getByRole('button', { name: 'Search' }).click();
    await page.getByRole('row', { name: 'Select admin admin (' }).getByRole('button').click();
    await page.waitForTimeout(2000);

    // Save the restored authentication state
    // await page.context().storageState({ path: 'playwright/.auth/user.json' });

    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);
  });*/

  test('all categories disabled', async ({ page }) => {
    // ARRANGE Navigate to Administration Users

    // ACT Disable all categories
    await expect(page.getByText('User name admin')).toBeVisible();
    await page.getByRole('textbox', { name: 'Search...' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).fill('UnitTest');
    await page.getByRole('button', { name: 'Search' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Actions ' }).click();
    await page.getByRole('link', { name: 'Permissions' }).click();
    await page
      .locator('div')
      .filter({ hasText: /^Pages$/ })
      .locator('span')
      .nth(1)
      .click();
    await page.getByRole('button', { name: ' Save' }).click();

    // ASSERT Sign into UnitTest user and verify that all categories are disabled
    // Sign into the new user
    await page.getByTestId('kt_header').locator('div').filter({ hasText: 'Giant\\admin' }).nth(3).click();
    await page.getByRole('link', { name: ' Back to my account ' }).click();
    await page.getByRole('link', { name: ' Clients' }).click();
    await page.getByRole('row', { name: ' Actions  Giant The Giant' }).getByRole('button').click();
    await page.getByRole('link', { name: 'Login as this client' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).fill('UnitTest');
    await page.getByRole('dialog').getByRole('button', { name: 'Search' }).click();
    await page.getByRole('row', { name: 'Select UnitTest Unit' }).getByRole('button').click();
    await page.waitForTimeout(500);

    // Verify that all categories are disabled
    await expect(page.getByRole('link', { name: ' Dashboard' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: ' Events' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: ' Administration ' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: ' Clients' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: ' Editions' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: ' Copy Events Across Clients' })).not.toBeVisible();
    await expect(page.getByRole('link', { name: ' Demo UI Components' })).not.toBeVisible();

    // Change back to admin user
    await page.getByTestId('kt_header').locator('div').filter({ hasText: 'Giant\\UnitTest' }).nth(3).click();
    await page.getByRole('link', { name: ' Back to my account ' }).click();
    await page.getByRole('link', { name: ' Clients' }).click();
    await page.getByRole('row', { name: ' Actions  Giant The Giant' }).getByRole('button').click();
    await page.getByRole('link', { name: 'Login as this client' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).fill('admin');
    await page.getByRole('dialog').getByRole('button', { name: 'Search' }).click();
    await page.getByRole('row', { name: 'Select admin admin (' }).getByRole('button').click();
    await page.waitForTimeout(2000);

    // Save the restored authentication state
    //await page.context().storageState({ path: 'playwright/.auth/user.json' });

    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);
  });

  test('export excel file', async ({ page }) => {
    // ARRANGE Navigate to Administration Users

    // ACT Export excel file, delete all users, and import it
    await page.getByRole('button', { name: ' Excel operations ' }).click();
    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('ExportUsersToExcelButton').click();
    const download = await downloadPromise;

    // ASSERT Verify that the excel file was downloaded correctly
    const suggestedFileName = download.suggestedFilename();
    expect(suggestedFileName).toMatch(/\.xlsx$/); // Verify it's an Excel file

    const downloadPath = await download.path();
    expect(downloadPath).toBeTruthy(); // Verify download path exists

    // Verify file exists and has reasonable content size
    expect(fs.existsSync(downloadPath)).toBeTruthy();
    const stats = fs.statSync(downloadPath);

    // Verify that the file is at least 100 bytes
    expect(stats.size).toBeGreaterThan(100);

    // Log the file location for manual verification if needed
    console.log(`Excel file downloaded to: ${downloadPath}`);

    // Clean up - delete the downloaded file
    fs.unlinkSync(downloadPath);
    expect(fs.existsSync(downloadPath)).toBeFalsy(); // Verify file was deleted
  });

  test('excel import users', async ({ page }) => {
    // ARRANGE Navigate to Administration Users

    // ACT Download excel import template file and import it
    // Download template file
    await page.getByRole('button', { name: ' Excel operations ' }).click();
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('link', { name: 'click here' }).click();
    const download = await downloadPromise;

    // Save template file
    const templatePath = path.join(__dirname, 'data', 'ImportUsersSampleFile.xlsx');
    await download.saveAs(templatePath);

    // Import users from downloaded template file
    await page.getByRole('button', { name: ' Excel operations ' }).click();
    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.locator('span.ui-button-text.ui-clickable').filter({ hasText: 'Import from excel' }).click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles(templatePath);

    console.log('File uploaded, waiting for import to finish, this can take a while... (up to 2 minutes)');
    // Wait for import to complete
    await page.waitForTimeout(30000);
    await page.reload();

    // Clean up - delete the template file
    fs.unlinkSync(templatePath);

    // ASSERT Verify that the imported users exist in the table now and delete them
    // Verify that imported users exist in the table
    await page.getByRole('textbox', { name: 'Search...' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).fill('JohnDoe');
    await page.getByRole('button', { name: 'Search' }).click();

    await expect(page.getByRole('cell', { name: 'JohnDoe' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'John', exact: true })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Doe', exact: true })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'john.doe@acme.com' })).toBeVisible();

    await page.getByRole('textbox', { name: 'Search...' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).fill('DouglasAdams42');
    await page.getByRole('button', { name: 'Search' }).click();

    await expect(page.getByRole('cell', { name: 'DouglasAdams42' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Douglas Noel' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Adams', exact: true })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'douglas.n.adams@gmail.com' })).toBeVisible();

    // Delete imported users
    await page.getByRole('textbox', { name: 'Search...' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).fill('JohnDoe');
    await page.getByRole('button', { name: 'Search' }).click();

    await page.getByRole('button', { name: ' Actions ' }).click();
    await page.getByRole('link', { name: 'Delete' }).click();
    await expect(page.getByTestId('swal2-content')).toContainText('User JohnDoe will be deleted.');
    await page.getByRole('button', { name: 'Yes' }).click();

    await expect(page.getByRole('cell', { name: 'JohnDoe' })).not.toBeVisible();
    await expect(page.getByRole('cell', { name: 'John', exact: true })).not.toBeVisible();
    await expect(page.getByRole('cell', { name: 'Doe', exact: true })).not.toBeVisible();
    await expect(page.getByRole('cell', { name: 'john.doe@acme.com' })).not.toBeVisible();

    await page.getByRole('textbox', { name: 'Search...' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).fill('DouglasAdams42');
    await page.getByRole('button', { name: 'Search' }).click();

    await page.getByRole('button', { name: ' Actions ' }).click();
    await page.getByRole('link', { name: 'Delete' }).click();
    await expect(page.getByTestId('swal2-content')).toContainText('User DouglasAdams42 will be deleted.');
    await page.getByRole('button', { name: 'Yes' }).click();

    await expect(page.getByRole('cell', { name: 'DouglasAdams42' })).not.toBeVisible();
    await expect(page.getByRole('cell', { name: 'Douglas Noel' })).not.toBeVisible();
    await expect(page.getByRole('cell', { name: 'Adams', exact: true })).not.toBeVisible();
    await expect(page.getByRole('cell', { name: 'douglas.n.adams@gmail.com' })).not.toBeVisible();
  });

  test('delete unit test user', async ({ page }) => {
    // ARRANGE Wait for table to populate
    await expect(page.getByText('User name admin')).toBeVisible();

    // ACT Delete UnitTest user
    await page.getByRole('textbox', { name: 'Search...' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).fill('UnitTest');
    await page.getByRole('button', { name: 'Search' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: ' Actions ' }).click();
    await page.waitForTimeout(500);
    await page.getByRole('link', { name: 'Delete' }).click();
    await page.getByRole('button', { name: 'Yes' }).click();

    // ASSERT Verify that the UnitTest user was deleted
    await page.getByRole('textbox', { name: 'Search...' }).click();
    await page.getByRole('textbox', { name: 'Search...' }).fill('UnitTest');
    await page.getByRole('button', { name: 'Search' }).click();

    await expect(page.getByText('User name UnitTest')).not.toBeVisible();
    await expect(page.getByRole('cell', { name: 'Unit', exact: true })).not.toBeVisible();
    await expect(page.getByRole('cell', { name: 'unit@test.org' })).not.toBeVisible();
  });
});
