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

    // Navigate to Administration Organization Units
    await page.getByRole('link', { name: ' Administration ' }).click();
    await page.getByRole('link', { name: ' Organization Units' }).click();
});

test.describe('Organization Units', { tag: '@regression' }, () => {
    test('create organization tree', async ({ page }) => {
        // ARRANGE Navigate to Administration Organization Units
    
        // ACT Create root and sub-unit
        await page.getByRole('button', { name: ' Add root unit' }).click();
        await page.getByTestId('OrganizationUnitDisplayName').click();
        await page.getByTestId('OrganizationUnitDisplayName').fill('TreeTest');
        await page.getByRole('button', { name: ' Save' }).click();
        await page.waitForTimeout(500);
        await page.getByText('TreeTest').click({
            button: 'right'
        });
        await page.getByRole('link', { name: 'Edit' }).click();
        await page.getByTestId('OrganizationUnitDisplayName').click();
        await page.getByTestId('OrganizationUnitDisplayName').fill('TreeTestEdited');
        await page.getByRole('button', { name: ' Save' }).click();
        await page.waitForTimeout(500);
        await page.getByText('TreeTestEdited').click({
          button: 'right'
        });
        await page.getByRole('link', { name: 'Add sub-unit' }).click();
        await page.getByTestId('OrganizationUnitDisplayName').fill('TestSub-Unit');
        await page.getByRole('button', { name: ' Save' }).click();

        await page.getByRole('treeitem', { name: '  TreeTestEdited 0 Members' }).locator('span').first().click();
        await page.waitForTimeout(500);
        await page.getByText('TestSub-Unit').click({
          button: 'right'
        });
        await page.getByRole('link', { name: 'Edit' }).click();
        await page.getByTestId('OrganizationUnitDisplayName').click();
        await page.getByTestId('OrganizationUnitDisplayName').fill('TestSub-UnitEdited');
        await page.getByRole('button', { name: ' Save' }).click();
    
        // ASSERT Validate new root and sub-unit were added correctly
        await expect(page.getByRole('tree').getByText('TreeTestEdited')).toBeVisible();
        await expect(page.getByText('TestSub-UnitEdited')).toBeVisible();

    });

    test('add member and event to organization tree', async ({ page }) => {
        // ARRANGE Navigate to Administration Organization Units
        await page.getByRole('treeitem', { name: '  TreeTestEdited 0 Members' }).locator('span').first().click();
    
        // ACT Create a second sub-unit and add a member and event to it 
        await page.getByText('TreeTestEdited').click({
          button: 'right'
        });
        await page.getByRole('link', { name: 'Add sub-unit' }).click();
        await page.getByTestId('OrganizationUnitDisplayName').click();
        await page.getByTestId('OrganizationUnitDisplayName').fill('TestSub-UnitEvent');
        await page.getByRole('button', { name: ' Save' }).click();

        // Add a member to TestSub-UnitEdited 
        await page.getByText('TestSub-UnitEdited').click();
        await page.getByRole('button', { name: ' Add member' }).click();
        await page.getByRole('textbox', { name: 'Search...' }).click();
        await page.getByRole('textbox', { name: 'Search...' }).fill('Jim');
        await page.getByRole('button', { name: 'Search' }).click();
        await page.getByRole('row', { name: 'Jim Lavin (jim@customreg.com)' }).locator('p-tablecheckbox span').click();
        await page.getByRole('button', { name: ' Save' }).click();

        // Add event to TestSub-UnitEvent
        await page.getByText('TestSub-UnitEvent').click();
        await page.getByTestId('kt_wrapper').getByRole('link', { name: 'Events' }).click();
        await page.getByRole('button', { name: ' AddEvent' }).click();
        await page.getByRole('textbox', { name: 'Search...' }).click();
        await page.getByRole('textbox', { name: 'Search...' }).fill(config.eventName);
        await page.getByRole('button', { name: 'Search' }).click();
        await page.getByRole('row', { name: config.eventName }).locator('p-tablecheckbox span').click();
        await page.getByRole('button', { name: ' Save' }).click();
    
        // ASSERT Reload the page and verify that the new members and event are displayed properly
        await page.reload();
        await page.waitForTimeout(500);
        await page.getByRole('treeitem', { name: '  TreeTestEdited 0 Members' }).locator('span').first().click();
        
        await page.getByText('TestSub-UnitEdited').click();
        await page.waitForTimeout(500);
        await expect(page.getByRole('cell', { name: 'jim.lavin' })).toBeVisible();
        await page.getByTestId('kt_wrapper').getByRole('link', { name: 'Events' }).click();
        await expect(page.getByTestId('OuEventsTable')).toContainText('No data');

        await page.getByText('TestSub-UnitEvent').click();
        await page.waitForTimeout(500);
        await page.getByRole('link', { name: 'Members' }).click();
        await expect(page.getByTestId('OuMembersTable')).toContainText('No data');
        await page.getByTestId('kt_wrapper').getByRole('link', { name: 'Events' }).click();
        await expect(page.getByRole('cell', { name: config.eventName })).toBeVisible();

        // Put event back where it is supposed to be so it doesn't kill every other test
        await page.locator('p-treenode span').first().click();
        await page.getByText('All Shows').click();
        await page.getByTestId('kt_wrapper').locator('a').filter({ hasText: 'Events' }).click();
        await page.getByText('AddEvent').click();
        await page.locator('addeventmodal').getByPlaceholder('Search...').click();
        await page.locator('addeventmodal').getByPlaceholder('Search...').fill(config.eventName);
        await page.locator('form').filter({ hasText: config.eventName }).locator('button').click();
        await page.locator('tr').filter({ hasText: config.eventName }).locator('p-tablecheckbox span').click();
        await page.locator('addeventmodal button').filter({ hasText: 'Save' }).click();
    });

    test('delete test units from organization tree', async ({ page }) => {
        // ARRANGE Navigate to Administration Organization Units
        await page.getByRole('treeitem', { name: '  TreeTestEdited 0 Members' }).locator('span').first().click();
    
        // ACT Nothing to ACT on
        await page.getByText('TestSub-UnitEdited').click();
        await page.getByRole('button', { name: 'Delete' }).click();
        await page.getByRole('button', { name: 'Yes' }).click();
        await page.getByText('TestSub-UnitEvent').click({
          button: 'right'
        });
        await page.getByRole('link', { name: 'Delete' }).click();
        await page.getByRole('button', { name: 'Yes' }).click();
        
        await page.getByText('TreeTestEdited').click({
          button: 'right'
        });
        await page.getByRole('link', { name: 'Delete' }).click();
        await page.getByRole('button', { name: 'Yes' }).click();
        await page.waitForTimeout(500);
    
        // ASSERT Check that table has NOT appeared, and export button is disabled
        await expect(page.getByText('TreeTestEdited')).not.toBeVisible();
        await expect(page.getByRole('group').getByText('TestSub-UnitEdited')).not.toBeVisible();
        await expect(page.getByRole('group').getByText('TestSub-UnitEvent')).not.toBeVisible();
    });

});