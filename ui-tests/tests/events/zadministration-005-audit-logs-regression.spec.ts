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
let menuItem = 'Administration';

test.beforeEach(async ({ page }) => {
    let rawdata = fs.readFileSync('test-config.json');
    config = JSON.parse(rawdata);

    await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);

    // Expands event menu
    await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);
});

test.describe('Audit Logs', { tag: '@regression' }, () => {
    test('operation logs filters', async ({ page }) => {
        // ARRANGE Navigate to Administration Audit Logs
        await page.getByRole('link', { name: ' Administration ' }).click();
        await page.getByRole('link', { name: ' Audit logs' }).click();
    
        // ACT Set filters
        await page.getByTestId('StartEndRange').click();
        await page.waitForTimeout(500);
        await page.getByTestId('StartEndRange').fill('02/05/2002 - 12/19/2042');
        await page.waitForTimeout(500);
        await page.getByTestId('UsernameAuditLog').click();
        await page.waitForTimeout(500);
        await page.getByTestId('UsernameAuditLog').fill('jim.lavin');
        await page.waitForTimeout(500);
        await page.getByText('Show advanced filters').click();
        await page.getByTestId('ServiceName').click();
        await page.getByTestId('ServiceName').fill('RegistrantAppService');
        await page.locator('input[name="MinExecutionDuration"]').click();
        await page.locator('input[name="MinExecutionDuration"]').fill('0');
        await page.locator('input[name="MaxExecutionDuration"]').click();
        await page.locator('input[name="MaxExecutionDuration"]').fill('30100');
        await page.getByTestId('MethodName').click();
        await page.getByTestId('MethodName').fill('GetRegistrants');
        await page.getByTestId('HasException').selectOption('true');
        await page.getByTestId('BrowserInfo').click();
        await page.getByTestId('BrowserInfo').fill('Chrome');
        await page.waitForTimeout(500);
        await page.getByRole('button', { name: ' Refresh' }).click();
        await page.waitForTimeout(500);

        // ASSERT Verify the proper operation showed up in the table
        await expect(page.getByRole('cell', { name: '2024-05-15 06:12:59' })).toBeVisible();
        await expect(page.getByRole('cell', { name: 'jim.lavin' })).toBeVisible();
        await expect(page.getByRole('cell', { name: 'RegistrantAppService' })).toBeVisible();
        await expect(page.getByRole('cell', { name: 'GetRegistrants' })).toBeVisible();

        // Check Audit Log Details
        await page.getByRole('button', { name: 'Search' }).click();
        await expect(page.getByText('jim.lavin', { exact: true })).toBeVisible();
        await expect(page.getByRole('dialog')).toContainText('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 Edg/124.0.0.0');
        await expect(page.getByText('RegistrantAppService', { exact: true })).toBeVisible();
        await expect(page.getByText('GetRegistrants', { exact: true })).toBeVisible();
        await expect(page.getByText('ms')).toBeVisible();
        await page.getByRole('dialog').getByText('Close').click();
    });

    test('operation logs export to excel', async ({ page }) => {
        // ARRANGE Navigate to Administration Audit Logs
        await page.getByRole('link', { name: ' Administration ' }).click();
        await page.getByRole('link', { name: ' Audit logs' }).click();
    
        // ACT Set filters and export
        await page.getByTestId('StartEndRange').click();
        await page.waitForTimeout(500);
        await page.getByTestId('StartEndRange').fill('02/05/2002 - 12/19/2042');
        await page.waitForTimeout(500);
        await page.getByTestId('UsernameAuditLog').click();
        await page.waitForTimeout(500);
        await page.getByTestId('UsernameAuditLog').fill('jim.lavin');
        await page.waitForTimeout(500);
        await page.getByRole('button', { name: ' Refresh' }).click();
        await page.waitForTimeout(500);

        // Wait for the table to be populated
        await expect(page.getByRole('cell', { name: 'jim.lavin' }).first()).toBeVisible();

        const downloadPromise = page.waitForEvent('download');
        await page.getByRole('button', { name: ' Export to excel' }).click();
        const download = await downloadPromise;

        // ASSERT Verify the file successfully downloaded and delete it
        // Verify it's an Excel file with AuditLogs in the name
        const filename = download.suggestedFilename();
        expect(filename).toMatch(/AuditLogs/);
        expect(filename).toMatch(/\.xlsx$/);
        
        // Save the file to verify it exists and has content
        const downloadPath = path.join('test-downloads', download.suggestedFilename());
        await download.saveAs(downloadPath);
        
        // Verify the file exists and has content
        expect(fs.existsSync(downloadPath)).toBeTruthy();
        const stats = fs.statSync(downloadPath);
        expect(stats.size).toBeGreaterThan(1);
        
        // Clean up the test file
        fs.unlinkSync(downloadPath);
    });

    test('change logs functionality', async ({ page }) => {
        test.setTimeout(240000); // Set test timeout to 4 minutes
        
        // ARRANGE Navigate to Administration Audit Logs
        await page.getByRole('link', { name: ' Administration ' }).click();
        await page.getByRole('link', { name: ' Audit logs' }).click();
    
        // ACT Make a new event and delete it
        await page.getByRole('link', { name: ' Events' }).click();
        await page.waitForTimeout(500);
        await page.getByRole('button', { name: ' Create New Event' }).click();
        await page.waitForTimeout(500);
        await page.locator('input[name="name"]').click();
        await page.waitForTimeout(500);
        await page.locator('input[name="name"]').fill('Audit Log Test Event');
        await page.waitForTimeout(500);
        await page.locator('input[name="showDays"]').click();
        await page.waitForTimeout(500);
        await page.locator('input[name="showDays"]').fill('09/12/2000 - 09/15/2100');
        await page.waitForTimeout(500);
        await page.locator('input[name="name"]').click();
        await page.waitForTimeout(500);
        await page.getByRole('button', { name: ' Save' }).click();
        await page.waitForTimeout(500);
        // Use a more specific selector for the search box in the events table
        const searchBox = page.locator('.kt-portlet__body input[type="text"]').first();
        await searchBox.click();
        await searchBox.fill('Audit Log Test Event');
        await page.getByRole('cell', { name: ' Go Audit Log Test Event' }).click();
        await page.getByTestId('kt_wrapper').getByText('Delete').click();
        await page.getByRole('button', { name: 'Yes' }).click();

        // ASSERT Check the audit log change logs for the creation and deletion of the event
        await page.getByRole('link', { name: ' Administration ' }).click();
        await page.getByRole('link', { name: ' Audit logs' }).click();
        await page.getByRole('link', { name: 'Change logs' }).click();

        await page.getByTestId('UserNameEntityChange').click();
        await page.getByTestId('UserNameEntityChange').fill('admin');
        await page.getByTestId('EntityTypeFullName').selectOption('CustomReg.RegistrationEvents.Event');
        await page.getByRole('button', { name: ' Refresh' }).click();
        
        // Click the details button on the first matching CREATED event row
        await page.getByRole('row').filter({ hasText: /Created.*CustomReg\.RegistrationEvents\.Event/ }).first().getByRole('button').click();

        // Wait for dialog to be visible and stable
        const detailsDialog = page.getByRole('dialog');
        await detailsDialog.waitFor({ state: 'visible', timeout: 120000 });
        
        // Wait for the table to be populated and contain the expected data
        await expect(detailsDialog.getByRole('table')).toBeVisible({ timeout: 120000 });
        await expect(detailsDialog.getByText('StartDay')).toBeVisible({ timeout: 160000 });
        
        // Verify each property's new value with increased timeout
        await expect(detailsDialog.getByRole('row').filter({ hasText: 'StartDay' })
            .getByRole('cell', { name: '2000-09-11 14:00:00' })).toBeVisible({ timeout: 120000 });
        await expect(detailsDialog.getByRole('row').filter({ hasText: 'Name' })
            .getByRole('cell', { name: 'Audit Log Test Event' })).toBeVisible({ timeout: 120000 });
        await expect(detailsDialog.getByRole('row').filter({ hasText: 'IsDeleted' })
            .getByRole('cell', { name: 'false' })).toBeVisible({ timeout: 120000 });
        await expect(detailsDialog.getByRole('row').filter({ hasText: 'EndDay' })
            .getByRole('cell', { name: '2100-09-15 13:59:59' })).toBeVisible({ timeout: 120000 });
        
        await page.getByTestId('kt_wrapper').getByText('Close').click();

        // Click the details button on the first matching DELETED event row
        await page.getByRole('row').filter({ hasText: /Deleted.*CustomReg\.RegistrationEvents\.Event/ }).first().getByRole('button').click();

        // Check the property values in the details dialog
        const detailsDialogDelete = page.getByRole('dialog');

        // Verify each property's new value
        await expect(detailsDialogDelete.getByRole('row').filter({ hasText: 'StartDay' })
            .getByRole('cell', { name: '2000-09-11 14:00:00' })).toBeVisible();
        await expect(detailsDialogDelete.getByRole('row').filter({ hasText: 'Name' })
            .getByRole('cell', { name: 'Audit Log Test Event' })).toBeVisible();
        await expect(detailsDialogDelete.getByRole('row').filter({ hasText: 'IsDeleted' })
            .getByRole('cell', { name: 'false' })).toBeVisible(); // Why is this false when this log is for the deletion of the event?
        await expect(detailsDialogDelete.getByRole('row').filter({ hasText: 'EndDay' })
            .getByRole('cell', { name: '2100-09-15 13:59:59' })).toBeVisible();

        await page.getByTestId('kt_wrapper').getByText('Close').click();
    });

    test('change logs export to excel', async ({ page }) => {
        // ARRANGE Navigate to Administration Audit Logs
        await page.getByRole('link', { name: ' Administration ' }).click();
        await page.getByRole('link', { name: ' Audit logs' }).click();

        await page.getByRole('link', { name: 'Change logs' }).click();
    
        // ACT Set filters and export
        await page.getByTestId('UserNameEntityChange').click();
        await page.waitForTimeout(500);
        await page.getByTestId('UserNameEntityChange').fill('admin');
        await page.waitForTimeout(500);
        await page.getByTestId('EntityTypeFullName').selectOption('CustomReg.RegistrationEvents.Event');
        await page.waitForTimeout(500);
        await page.getByRole('button', { name: ' Refresh' }).click();
        await page.waitForTimeout(500);

        const download2Promise = page.waitForEvent('download');
        await page.getByRole('button', { name: ' Export to excel' }).click();
        const download2 = await download2Promise;

        // ASSERT Verify the file successfully downloaded and delete it
        // Verify it's an Excel file
        const filename = download2.suggestedFilename();
        expect(filename).toMatch(/DetailedLogs/);
        expect(filename).toMatch(/\.xlsx$/);
        
        // Save the file to verify it exists and has content
        const downloadPath = path.join('test-downloads', download2.suggestedFilename());
        await download2.saveAs(downloadPath);
        
        // Verify the file exists and has content
        expect(fs.existsSync(downloadPath)).toBeTruthy();
        const stats = fs.statSync(downloadPath);
        expect(stats.size).toBeGreaterThan(1);
        
        // Clean up the test file
        fs.unlinkSync(downloadPath);
    });
});