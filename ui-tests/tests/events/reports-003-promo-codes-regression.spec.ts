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
let menuItem = 'Reports';

test.beforeEach(async ({ page }) => {
  let rawdata = fs.readFileSync('test-config.json');
  config = JSON.parse(rawdata);

  await menuHelper.PickEventAndGo(page, config, config.eventGoButtonLocator);

  // Expands event menu
  await menuHelper.expandRootEventMenu(page, config.eventSafeCssName);
});

test.describe('Promo Codes Report', { tag: '@regression' }, () => {
  test('Promo Code Report Table', async ({ page }) => {
    // ARRANGE Navigate to Promo Codes Report
    await page.getByRole('link', { name: ' Reports ' }).click();
    await page.getByRole('link', { name: ' Promo Codes' }).click();

    // ACT No actions needed

    // ASSERT Check that the Promo Codes Report is returned to showing all Promo Code info
    await expect(page.getByPlaceholder('All Time')).toBeEmpty();
    await expect(page.getByRole('cell', { name: 'CHRIS10OFF' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'EDU10OFF' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'GOV10OFF' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'JIM10OFF' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'JIM20OFF' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Discount' }).first()).toBeVisible();
    await expect(page.getByRole('cell', { name: '$10 Off Attendees' })).toBeVisible();
    await expect(page.getByRole('cell', { name: '$130.00' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Discount' }).nth(1)).toBeVisible();
    await expect(page.getByRole('cell', { name: '% Off EDU/ORG Attendees' })).toBeVisible();
    await expect(page.getByRole('cell', { name: '$140.00' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Discount' }).nth(2)).toBeVisible();
    await expect(page.getByRole('cell', { name: '% Off GOV Attendees' })).toBeVisible();
    await expect(page.getByRole('cell', { name: '$70.00' }).first()).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Discount' }).nth(3)).toBeVisible();
    await expect(page.getByRole('cell', { name: '% Off Attendees' })).toBeVisible();
    await expect(page.getByRole('cell', { name: '$70.00' }).nth(1)).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Discount' }).nth(4)).toBeVisible();
    await expect(page.getByRole('cell', { name: '% Off Exhibitors' })).toBeVisible();
    await expect(page.getByRole('cell', { name: '$40.00' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Quantity ' })).toBeVisible();
    await expect(page.getByRole('cell', { name: '1', exact: true }).first()).toBeVisible();
  });

  test('Promo Codes Report Date Range Filter', async ({ page }) => {
    // ARRANGE Navigate to Promo Codes Report
    await page.getByRole('link', { name: ' Reports ' }).click();
    await page.getByRole('link', { name: ' Promo Codes' }).click();

    // ACT Set Date Filter to date with no Promo Codes
    await page.getByPlaceholder('All Time').click();
    await page.getByPlaceholder('All Time').fill('09/01/1890 - 09/04/1890');
    await page.waitForTimeout(500);
    await page.getByPlaceholder('All Time').press('Enter');

    // ASSERT Check that the Promo Codes Report is empty
    await expect(page.getByPlaceholder('All Time')).toHaveValue('09/01/1890 - 09/04/1890');
    await expect(page.getByRole('cell', { name: 'CHRIS10OFF' })).not.toBeVisible();
    await expect(page.getByRole('cell', { name: 'EDU10OFF' })).not.toBeVisible();
    await expect(page.getByRole('cell', { name: 'GOV10OFF' })).not.toBeVisible();
    await expect(page.getByRole('cell', { name: 'JIM10OFF' })).not.toBeVisible();
    await expect(page.getByRole('cell', { name: 'JIM20OFF' })).not.toBeVisible();
  });

  test('Promo Codes Report Date Range Filter Reset Button', async ({ page }) => {
    // ARRANGE Navigate to Promo Codes Report
    await page.getByRole('link', { name: ' Reports ' }).click();
    await page.getByRole('link', { name: ' Promo Codes' }).click();

    // ACT Set Date Filter to date with no Promo Codes and then click the reset button
    await page.getByPlaceholder('All Time').click();
    await page.getByPlaceholder('All Time').fill('09/01/1890 - 09/04/1890');
    await page.getByPlaceholder('All Time').press('Enter');
    await page.getByRole('button', { name: ' Reset' }).click();

    // ASSERT Check that the Promo Codes Report is returned to showing all Promo Codes
    await expect(page.getByPlaceholder('All Time')).toBeEmpty();
    await expect(page.getByRole('cell', { name: 'CHRIS10OFF' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'EDU10OFF' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'GOV10OFF' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'JIM10OFF' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'JIM20OFF' })).toBeVisible();
  });

  test('Promo Codes Report Export to Excel', async ({ page }) => {
    // ARRANGE Navigate to Promo Codes Report
    await page.getByRole('link', { name: ' Reports ' }).click();
    await page.getByRole('link', { name: ' Promo Codes' }).click();

    // ACT Download the Promo Codes Report Table
    const download6Promise = page.waitForEvent('download');
    await page.getByRole('button', { name: ' Export to excel' }).click();
    const download6 = await download6Promise;

    // ASSERT Verify the name of the downloaded file and delete it
    expect(download6.suggestedFilename()).toMatch(/PromoCodesReport/);
    expect(download6.suggestedFilename()).toMatch(/\.csv$/);
    await download6.delete();

  });
});
