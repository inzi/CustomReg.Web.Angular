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

test.describe('Languages', { tag: '@regression' }, () => {
    test('alter a language element', async ({ page }) => {
        // ARRANGE Navigate to Administration Languages
        await page.getByRole('link', { name: ' Administration ' }).click();
        await page.getByRole('link', { name: ' Languages' }).click();
    
        // ACT Alter an element in the English language
        await page.getByRole('row', { name: ' Actions  English (Default' }).getByRole('button').click();
        await page.getByRole('link', { name: 'Change texts' }).click();
        await page.getByTestId('TextsFilterForm').getByPlaceholder('Search...').click();
        await page.getByTestId('TextsFilterForm').getByPlaceholder('Search...').fill('Administration');
        await page.getByRole('button', { name: 'Refresh' }).click();
        await page.waitForTimeout(500);
        await page.getByRole('row', { name: 'Administration Administration' }).getByRole('button', { name: 'Edit' }).click();
        await page.getByTestId('TargetLanguageDisplayName').click();
        await page.getByTestId('TargetLanguageDisplayName').press('CapsLock');
        await page.getByTestId('TargetLanguageDisplayName').fill('AdministrationEDIT');
        await page.getByRole('button', { name: ' Save' }).click();
        
        // ASSERT Verify that the change to the English language element changed successfully. Revert the language alteration and verify that the language alteration has been reverted
        // Verify that the change to the English language element changed successfully
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await page.reload();
        await expect(page.getByRole('list')).toContainText('AdministrationEDIT');
        await expect(page.getByRole('link', { name: ' AdministrationEDIT ' })).toBeVisible();

        // Revert the language alteration
        await page.getByRole('link', { name: ' AdministrationEDIT ' }).click();
        await page.getByRole('link', { name: ' Languages' }).click();

        await page.getByRole('row', { name: ' Actions  English (Default' }).getByRole('button').click();
        await page.getByRole('link', { name: 'Change texts' }).click();
        await page.getByTestId('TextsFilterForm').getByPlaceholder('Search...').click();
        await page.getByTestId('TextsFilterForm').getByPlaceholder('Search...').fill('AdministrationEdit');
        await page.getByRole('button', { name: 'Refresh' }).click();
        await page.waitForTimeout(500);
        await page.getByRole('row', { name: 'Administration Administration' }).getByRole('button', { name: 'Edit' }).click();
        await page.getByTestId('TargetLanguageDisplayName').click();
        await page.getByTestId('TargetLanguageDisplayName').fill('Administration');
        await page.getByRole('button', { name: ' Save' }).click();
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await page.reload();
        await expect(page.getByRole('link', { name: ' Administration ' })).toBeVisible();
        await expect(page.getByRole('list')).toContainText('Administration');
    });

    test('simple language change', async ({ page }) => {
        // ARRANGE Navigate to Administration Languages
        await page.getByRole('link', { name: ' Administration ' }).click();
        await page.getByRole('link', { name: ' Languages' }).click();
    
        // ACT Change the language from English to Spanish
        await page.getByTestId('kt_header').locator('span').first().click();
        await page.locator('a').filter({ hasText: 'Español (Spanish)' }).click();

        // ASSERT Verify that the language change was successful and change language back to English
        // Verify that the language change was successful
        await expect(page.getByTestId('kt_aside_menu')).toContainText('Administración');
        await expect(page.getByTestId('kt_aside_menu')).toContainText('Unidades de organización');
        await expect(page.getByTestId('kt_aside_menu')).toContainText('Usuarios');
        await expect(page.getByTestId('kt_aside_menu')).toContainText('Lenguajes');
        await expect(page.getByTestId('kt_aside_menu')).toContainText('Registro de auditoría');
        await expect(page.getByTestId('kt_aside_menu')).toContainText('Suscripción');
        await expect(page.getByTestId('kt_aside_menu')).toContainText('Configuración');

        // Change language back to English
        await page.getByTestId('kt_header').locator('span').first().click();
        await page.locator('a').filter({ hasText: 'English' }).click();

        // Verify that the language was set back to English
        await expect(page.getByTestId('kt_aside_menu')).toContainText('Administration');
        await expect(page.getByTestId('kt_aside_menu')).toContainText('Organization Units');
        await expect(page.getByTestId('kt_aside_menu')).toContainText('Users');
        await expect(page.getByTestId('kt_aside_menu')).toContainText('Roles');
        await expect(page.getByTestId('kt_aside_menu')).toContainText('Languages');
        await expect(page.getByTestId('kt_aside_menu')).toContainText('Audit logs');
        await expect(page.getByTestId('kt_aside_menu')).toContainText('Subscription');
        await expect(page.getByTestId('kt_aside_menu')).toContainText('Visual Settings');
        await expect(page.getByTestId('kt_aside_menu')).toContainText('Settings');
    });
});