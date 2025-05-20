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

test.describe('Maintenance', { tag: '@regression' }, () => {

    test('download website logs', async ({ page }) => {
        // ARRANGE Change back to host user and navigate to maintenance page
        await page.locator('.kt-header__topbar-user').click();
        await page.getByRole('link', { name: ' Back to my account ' }).click();
        await expect(page.getByRole('button', { name: ' Refresh' })).toBeVisible();
        await page.waitForTimeout(500);
        const maintenanceLink = page.getByRole('link', { name: ' Maintenance' });
        if (!(await maintenanceLink.isVisible())) {
            await page.getByRole('link', { name: ' Administration ' }).click();
        }
        await maintenanceLink.click();
        await page.getByRole('link', { name: 'Website Logs' }).click();
    
        // ACT Refresh the logs and download the website logs
        await page.waitForTimeout(500);
        await page.getByRole('button', { name: ' Refresh' }).click();
        await page.waitForTimeout(500);
        await page.getByRole('button', { name: ' Refresh' }).click();
        await page.waitForTimeout(500);
        await page.getByRole('button', { name: ' Refresh' }).click();
        await page.waitForTimeout(500);

        const downloadPromise = page.waitForEvent('download');
        await page.getByRole('button', { name: ' Download all' }).click();
        const download = await downloadPromise;

        // ASSERT 
        // Verify it's an Excel file with AuditLogs in the name
        const filename = download.suggestedFilename();
        expect(filename).toMatch(/WebSiteLogs/);
        expect(filename).toMatch(/\.zip$/);
        
        // Save the file to verify it exists and has content
        const downloadPath = path.join('test-downloads', download.suggestedFilename());
        await download.saveAs(downloadPath);
        
        // Verify the file exists and has content
        expect(fs.existsSync(downloadPath)).toBeTruthy();
        const stats = fs.statSync(downloadPath);
        expect(stats.size).toBeGreaterThan(1);
        
        // Clean up the test file
        fs.unlinkSync(downloadPath);

        // Change back to client user
        await page.getByRole('link', { name: ' Clients' }).click();
        await page.getByRole('row', { name: ' Actions  Giant The Giant' }).getByRole('button').click();
        await page.getByRole('link', { name: 'Login as this client' }).click();
        await page.getByRole('row', { name: 'Select admin admin (' }).getByRole('button').click();
        await page.getByRole('link', { name: ' Administration ' }).click();

        // Save the restored authentication state
        await page.context().storageState({ path: 'playwright/.auth/user.json' });
        
    });
});