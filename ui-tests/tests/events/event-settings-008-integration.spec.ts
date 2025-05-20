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
let menuItem = 'IntegrationSettings';

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);
  await menuHelper.openMenuItem(menuItem, page, config.eventSafeCssName, 'EventSettings');
});

test.describe('Event Settings Integration Settings', { tag: '@regression' }, () => {
  test('editing/saving integration settings', async ({ page }) => {
    // ARRANGE Navigate to Integration Settings
    // await page.getByRole('link', { name: ' Event Settings ' }).click();
    // await page.getByRole('link', { name: ' Integration Settings' }).click();

    // ACT Make changes to and save new integration settings
    await page.getByTestId('integrationType').selectOption('2');
    await page.getByTestId('integrationShowGroupName').click();
    await page.getByTestId('integrationShowGroupName').fill('Integration Settings Test');

    // Save the changes
    await page.getByRole('button', { name: ' Save' }).click();
    await page.waitForTimeout(500);
    await expect(page.getByLabel('', { exact: true })).toBeVisible();

    // ASSERT Leave and return to Integration Settings page and verify changes were saved
    await page.reload({ waitUntil: 'networkidle' });

    await expect(page.getByTestId('integrationType')).toHaveValue('2');
    await expect(page.getByTestId('integrationShowGroupName')).toHaveValue('Integration Settings Test');
  });

  test('editing/saving JSON Table', async ({ page }) => {
    // ARRANGE Navigate to Integration Settings
    // await page.getByRole('link', { name: ' Event Settings ' }).click();
    // await page.getByRole('link', { name: ' Integration Settings' }).click();

    // ACT Make changes to and save new JSON Table
    // Add a new string to the JSON editor
    await page.getByRole('row', { name: 'Click to open the actions menu (Ctrl+M) (empty object)' }).getByRole('button').click();
    await page.waitForTimeout(100);
    await page.getByRole('button', { name: 'Append', exact: true }).click();
    await page.waitForTimeout(100);
    await page.getByRole('cell', { name: 'field', exact: true }).locator('div').click();
    await page.waitForTimeout(100);
    await page.getByRole('cell', { name: 'field', exact: true }).locator('div').fill('TestField');
    await page.waitForTimeout(100);
    await page.getByRole('cell', { name: 'value', exact: true }).locator('div').click();
    await page.waitForTimeout(100);
    await page.getByRole('cell', { name: 'value', exact: true }).locator('div').fill('TestValue');

    // Add a new array to the JSON editor
    await page.getByRole('button', { name: 'Click to open the actions' }).nth(1).click();
    await page.getByRole('button', { name: 'Duplicate' }).click();
    await page.getByText('TestField').nth(3).click();
    await page.getByText('TestField').nth(3).press('End');
    await page.getByText('TestField').nth(3).fill('TestFieldArray');
    await page.getByText('TestValue').nth(1).click();
    await page.getByText('TestValue').nth(1).press('End');
    await page.getByText('TestValue').nth(1).fill('TestValueArray');
    await page.getByRole('button', { name: 'Click to open the actions' }).nth(2).click();
    await page.getByRole('button', { name: 'Type', exact: true }).click();
    await page.getByRole('button', { name: 'Array' }).click();
    await page.getByRole('row', { name: 'Click to open the actions menu (Ctrl+M) (empty array)' }).getByRole('button').click();
    await page.getByRole('button', { name: 'Append', exact: true }).click();
    await page.getByRole('cell', { name: 'value', exact: true }).locator('div').click();
    await page.getByRole('cell', { name: 'value', exact: true }).locator('div').fill('Array0');
    await page.getByRole('button', { name: 'Click to open the actions' }).nth(3).click();
    await page.getByRole('button', { name: 'Append', exact: true }).click();
    await page.getByRole('cell', { name: 'value', exact: true }).locator('div').fill('Array1');

    // Add a new object to the JSON editor
    await page.getByRole('button', { name: 'Click to open the actions' }).nth(2).click();
    await page.getByRole('button', { name: 'Select the type of the field to be appended' }).click();
    await page.getByRole('button', { name: 'Object' }).click();
    await page.getByRole('cell', { name: 'field', exact: true }).locator('div').click();
    await page.getByRole('cell', { name: 'field', exact: true }).locator('div').fill('TestObject2');
    await page.getByRole('row', { name: 'Click to open the actions menu (Ctrl+M) (empty object)' }).getByRole('button').click();
    await page.getByRole('button', { name: 'Select the type of the field' }).click();
    await page.getByRole('button', { name: 'String' }).click();
    await page.getByRole('cell', { name: 'field', exact: true }).locator('div').click();
    await page.getByRole('cell', { name: 'field', exact: true }).locator('div').fill('TestField2');
    await page.getByRole('cell', { name: 'value', exact: true }).locator('div').click();
    await page.getByRole('cell', { name: 'value', exact: true }).locator('div').fill('TestValue2');

    // Save the changes
    await page.getByRole('button', { name: ' Save' }).click();
    await page.waitForTimeout(500);
    await expect(page.getByLabel('', { exact: true })).toBeVisible();

    // ASSERT Leave and return to Integration Settings page and verify changes were saved
    await page.reload({ waitUntil: 'networkidle' });

    await page.getByRole('row', { name: 'Click to expand/collapse this field (Ctrl+E). Ctrl+Click to expand/collapse including all childs. TestFieldArray [2]', exact: true }).getByRole('button').click();
    await page.getByRole('row', { name: 'Click to expand/collapse this field (Ctrl+E). Ctrl+Click to expand/collapse including all childs. TestObject2 {1}', exact: true }).getByRole('button').click();
    // Find the JSON editor element dynamically instead of using a hardcoded ID
    const jsonEditor = page.locator('.jsoneditor');

    // Check the content of the JSON editor
    await expect(jsonEditor.locator(':text-is("object")').first()).toBeVisible();
    await expect(jsonEditor.locator(':text-is("{3}")').first()).toBeVisible();
    await expect(jsonEditor.locator(':text-is("TestField")').first()).toBeVisible();
    await expect(jsonEditor.locator(':text-is("TestValue")').first()).toBeVisible();

    await expect(jsonEditor.locator(':text-is("TestFieldArray")').first()).toBeVisible();
    await expect(jsonEditor.locator(':text-is("[2]")').first()).toBeVisible();
    await expect(jsonEditor.locator(':text-is("0")').first()).toBeVisible();
    await expect(jsonEditor.locator(':text-is("Array0")').first()).toBeVisible();
    await expect(jsonEditor.locator(':text-is("1")').first()).toBeVisible();
    await expect(jsonEditor.locator(':text-is("Array1")').first()).toBeVisible();

    await expect(jsonEditor.locator(':text-is("TestObject2")').first()).toBeVisible();
    await expect(jsonEditor.locator(':text-is("{1}")').first()).toBeVisible();
    await expect(jsonEditor.locator(':text-is("TestField2")').first()).toBeVisible();
    await expect(jsonEditor.locator(':text-is("TestValue2")').first()).toBeVisible();
  });
});
