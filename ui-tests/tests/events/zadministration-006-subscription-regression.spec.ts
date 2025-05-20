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

test.describe('Subscription', { tag: '@regression' }, () => {
    test('subscription change and general page functionality', async ({ page }) => {
        // ARRANGE Navigate to Administration Audit Logs
        await page.getByRole('link', { name: ' Administration ' }).click();
        await page.getByRole('link', { name: ' Subscription' }).click();
    
        // ACT Change the subscription to each type
        await page.getByRole('link', { name: 'Upgrade' }).click();
        await page.getByRole('button', { name: 'Upgrade' }).first().click();
        await expect(page.getByText('Bronze Free')).toBeVisible();

        await page.getByRole('link', { name: 'Upgrade' }).click();
        await page.getByRole('button', { name: 'Upgrade' }).nth(1).click();
        await expect(page.getByText('Silver Free')).toBeVisible();

        await page.getByRole('link', { name: 'Upgrade' }).click();
        await page.getByRole('button', { name: 'Upgrade' }).nth(2).click();

        // ASSERT Verify the subscription was changed to the correct type and set the subscription back to the original type it was before the test
        await expect(page.getByText('Gold Free')).toBeVisible();

        await page.getByRole('link', { name: 'Upgrade' }).click();
        await page.getByRole('button', { name: 'Upgrade' }).nth(3).click();
        await expect(page.getByText('Enterprise Free')).toBeVisible();

        // Simple payment history tab check
        await page.getByRole('link', { name: 'Payment history' }).click();
        await expect(page.getByRole('cell', { name: 'Invoice', exact: true })).toBeVisible();
        await expect(page.getByRole('cell', { name: 'Edition ' })).toBeVisible();
        await expect(page.getByRole('cell', { name: 'Status ' })).toBeVisible();
        await page.getByRole('link', { name: 'Subscription information' }).click();
        await expect(page.getByText('Subscription end date')).toBeVisible();

    });
});
