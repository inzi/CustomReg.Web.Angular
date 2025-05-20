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

test.describe('Roles', { tag: '@regression' }, () => {
    test('create, edit, filter, and delete new role', async ({ page }) => {
        // ARRANGE Navigate to Administration Roles
        await page.getByRole('link', { name: ' Administration ' }).click();
        await page.getByRole('link', { name: ' Roles' }).click();
    
        // ACT Create, edit, filter, and delete new role
        // Create New Role
        await page.getByRole('button', { name: ' Create new role' }).click();
        await page.getByTestId('RoleDisplayName').click();
        await page.getByTestId('RoleDisplayName').fill('TestRole');
        await page.locator('label').filter({ hasText: 'Default' }).locator('span').click();
        await page.getByRole('link', { name: 'Permissions' }).click();
        await page.getByTestId('kt_wrapper').getByPlaceholder('Search...').click();
        await page.getByTestId('kt_wrapper').getByPlaceholder('Search...').fill('Pages');
        await page.locator('div').filter({ hasText: /^Pages$/ }).locator('div').nth(1).click();
        await page.getByRole('button', { name: ' Save' }).click();

        // Set filter to Tickets
        await page.getByRole('combobox').selectOption('Pages.Tenant.Event.Settings.Printing.Tickets');
        await page.getByRole('button', { name: ' Refresh' }).click();
        await expect(page.getByText('TestRole')).toBeVisible();
        await expect(page.getByText('report', { exact: true })).not.toBeVisible();

        // Edit TestRole to no longer have access to Tickets
        await page.getByRole('row', { name: ' Actions  TestRole' }).getByRole('button').click();
        await page.getByRole('link', { name: 'Edit' }).click();
        await page.getByRole('link', { name: 'Permissions' }).click();
        await page.getByRole('treeitem', { name: '  Edit Variables' }).locator('span').nth(1).click();
        await page.locator('div').filter({ hasText: /^Variables$/ }).locator('span').nth(1).click();
        await page.getByRole('treeitem', { name: '  Design Tickets' }).locator('span').nth(1).click();
        await page.getByRole('treeitem', { name: '  Create Tickets' }).locator('span').nth(1).click();
        await page.getByRole('treeitem', { name: '  Assign Tickets' }).locator('span').nth(1).click();
        await page.getByRole('treeitem', { name: '  [Edit barcode]' }).locator('span').nth(1).click();
        await page.locator('div').filter({ hasText: /^\[Barcode\]$/ }).locator('span').nth(1).click();
        await page.locator('div').filter({ hasText: /^Tickets$/ }).locator('span').nth(1).click();
        await page.getByRole('button', { name: ' Save' }).click();

        // Check TestTole history for the creation
        await page.getByRole('combobox').selectOption('Pages.Administration');
        await page.getByRole('button', { name: ' Refresh' }).click();
        await expect(page.getByText('TestRole')).toBeVisible();

        await page.getByRole('row', { name: ' Actions  TestRole' }).getByRole('button').click();
        await page.getByRole('link', { name: 'History' }).click();
        await expect(page.getByRole('cell', { name: 'Created' })).toBeVisible();
        await page.getByRole('dialog').getByText('Close').click();
        
    
        // ASSERT Verify that TestRole no longer has access to Tickets and delete TestRole
        await page.getByRole('combobox').selectOption('Pages.Tenant.Event.Settings.Printing.Tickets');
        await page.getByRole('button', { name: ' Refresh' }).click();
        await page.waitForTimeout(500);
        await expect(page.getByText('TestRole')).not.toBeVisible();

        // Delete TestRole
        await page.getByRole('combobox').selectOption('');
        await page.getByRole('button', { name: ' Refresh' }).click();
        await page.getByRole('row', { name: ' Actions  TestRole' }).getByRole('button').click();
        await page.getByRole('link', { name: 'Delete' }).click();
        await page.getByRole('button', { name: 'Yes' }).click();
        await page.waitForTimeout(500);
        await expect(page.getByText('TestRole')).not.toBeVisible();
        
    });
});