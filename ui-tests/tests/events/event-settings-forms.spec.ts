import { test, expect, type Page } from '@playwright/test';

test.use({
    viewport: {
        height: 1080,
        width: 1920
    }
});

const eventName: string = process.env.EventName ? process.env.EventName : "My Event";
const eventNameLocator: string = process.env.EventNameLocator ? process.env.EventNameLocator : "MY_EVENT";

test.beforeEach(async ({ page }) => {
    await page.goto('/app/main/events');
    await page.locator(`id=${eventNameLocator}`).click();
    await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
    await page.getByRole('link', { name: ' Dashboard' }).click();
    await page.getByRole('link', { name: ' Event Settings' }).click();
});

test.describe('Event Settings Forms', () => {

    test('should set the on-line registration form active', async ({ page }) => {
        await page.getByRole('link', { name: ' Forms' }).click();
        await page.getByRole('button', { name: 'Edit' }).first().click();
        await page.getByPlaceholder('Form Name...').click();
        await page.getByPlaceholder('Form Name...').fill('Online Registration');
        await page.getByPlaceholder('Form Description...').click();
        await page.getByPlaceholder('Form Description...').fill('Default online registration form');
        await page.getByRole('button', { name: 'Inactive' }).click();
        await page.getByText('Active', { exact: true }).click();
        await page.getByPlaceholder('Active Until...').click();
        await page.getByPlaceholder('Active Until...').fill('09/14/2024');
        await page.getByPlaceholder('Active Until...').press('Enter');
        await page.getByRole('button', { name: 'Save' }).click();
        await expect(page.locator('css=.badge.bg-warning.text-dark')).toBeVisible();
        await expect(page.getByText('Until: 9/14/24')).toBeVisible();
        await page.getByRole('link', { name: ' Events' }).click();
        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await expect(page.locator('id=setForms')).toBeChecked();
        await expect(page.locator('css=.badge.bg-warning.text-dark')).toBeVisible();
        await expect(page.getByText('Until: 9/14/24')).toBeVisible();
    });

    test('should add demographic items to public form', async ({ page }) => {
        await page.getByRole('link', { name: ' Forms' }).click();
        await page.getByRole('link', { name: 'Build' }).first().click();
        await page.getByText('What is your favorite beer').dragTo(page.locator('#field-phone'));
        await page.getByText('Do you like pretzels with').dragTo(page.getByText('What is your favorite beer'));
        await page.getByRole('button', { name: 'Save' }).click();
        await page.goto('/app/main/events');
        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await page.getByRole('link', { name: ' Event Settings' }).click();
        await page.getByRole('link', { name: ' Forms' }).click();
        await page.getByRole('link', { name: 'Build' }).first().click();
        await expect(page.locator('registration-step-list div').filter({ hasText: /^\*What is your favorite beer style$/ }).first()).toBeVisible();
        await expect(page.locator('registration-step-list div').filter({ hasText: /^\*Do you like pretzels with your beer$/ }).first()).toBeVisible();
        await page.getByRole('link', { name: ' Events' }).click();
        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
    });

    test('should hide demographic item based on rule on public form', async ({ page }) => {
        await page.getByRole('link', { name: ' Forms' }).click();
        await page.getByRole('link', { name: 'Build' }).first().click();
        await page.locator('registration-step-list div').filter({ hasText: /^\*Do you like pretzels with your beer$/ }).first().click();
        await page.getByRole('button', { name: 'Add Rule' }).first().click();
        await page.locator('div').filter({ hasText: /^DemographicPackageSelectionCountryPromo Code$/ }).getByRole('combobox').selectOption('demographic');
        await page.locator('div').filter({ hasText: /^Do you like pretzels with your beerWhat is your favorite beer style$/ }).getByRole('combobox').selectOption('What is your favorite beer style');
        await page.locator('div').filter({ hasText: /^PilsnerStoutIPAWheatBelgian$/ }).getByRole('combobox').selectOption('Wheat');
        await page.getByRole('button', { name: 'Save' }).click();
        await page.getByRole('link', { name: ' Events' }).click();
        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await page.getByRole('link', { name: ' Event Settings' }).click();
        await page.getByRole('link', { name: ' Forms' }).click();
        await page.getByRole('link', { name: 'Build' }).first().click();
        await page.locator('registration-step-list div').filter({ hasText: /^\*Do you like pretzels with your beer$/ }).first().click();
        await expect(page.locator('div').filter({ hasText: /^DemographicPackageSelectionCountryPromo Code$/ }).getByRole('combobox').first()).toHaveValue('demographic');
        await expect(page.locator('div').filter({ hasText: /^PilsnerStoutIPAWheatBelgian$/ }).getByRole('combobox').first()).toHaveValue('Wheat');
        await page.getByRole('button', { name: 'Save' }).click();
        await page.getByRole('link', { name: ' Events' }).click();
        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
    });

    test('should add promocode field to packages step on public form', async ({ page }) => {
        await page.getByRole('link', { name: ' Forms' }).click();
        await page.getByRole('link', { name: 'Build' }).first().click();
        await page.locator('#field-promo-code').dragTo(page.locator('registration-step-list #field-package-group'));
        await page.getByRole('button', { name: 'Save' }).click();
        await page.getByRole('link', { name: ' Events' }).click();
        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await page.getByRole('link', { name: ' Event Settings' }).click();
        await page.getByRole('link', { name: ' Forms' }).click();
        await page.getByRole('link', { name: 'Build' }).first().click();
        await expect(page.locator('div:nth-child(3) > registration-step > div > .card-body')).toContainText('Promo Code');
        await page.getByRole('button', { name: ' Manage Forms' }).click();
        await page.getByRole('link', { name: ' Events' }).click();
        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
    });

    test('should add demographic items to internal form', async ({ page }) => {
        await page.getByRole('link', { name: ' Forms' }).click();
        await page.getByRole('link', { name: 'Build' }).nth(1).click();
        await page.getByText('What is your favorite beer').dragTo(page.locator('#field-phone'));
        await page.getByText('Do you like pretzels with').dragTo(page.getByText('What is your favorite beer'));
        await page.getByRole('button', { name: 'Save' }).click();
        await page.goto('/app/main/events');
        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await page.getByRole('link', { name: ' Event Settings' }).click();
        await page.getByRole('link', { name: ' Forms' }).click();
        await page.getByRole('link', { name: 'Build' }).nth(1).click();
        await expect(page.locator('registration-step-list div').filter({ hasText: /^\*What is your favorite beer style$/ }).first()).toBeVisible();
        await expect(page.locator('registration-step-list div').filter({ hasText: /^\*Do you like pretzels with your beer$/ }).first()).toBeVisible();
        await page.getByRole('link', { name: ' Events' }).click();
        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
    });

    test('should hide demographic item based on rule on internal form', async ({ page }) => {
        await page.getByRole('link', { name: ' Forms' }).click();
        await page.getByRole('link', { name: 'Build' }).nth(1).click();
        await page.locator('registration-step-list div').filter({ hasText: /^\*Do you like pretzels with your beer$/ }).first().click();
        await page.getByRole('button', { name: 'Add Rule' }).first().click();
        await page.locator('div').filter({ hasText: /^DemographicPackageSelectionCountryPromo Code$/ }).getByRole('combobox').selectOption('demographic');
        await page.locator('div').filter({ hasText: /^Do you like pretzels with your beerWhat is your favorite beer style$/ }).getByRole('combobox').selectOption('What is your favorite beer style');
        await page.locator('div').filter({ hasText: /^PilsnerStoutIPAWheatBelgian$/ }).getByRole('combobox').selectOption('Wheat');
        await page.getByRole('button', { name: 'Save' }).click();
        await page.getByRole('link', { name: ' Events' }).click();
        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await page.getByRole('link', { name: ' Event Settings' }).click();
        await page.getByRole('link', { name: ' Forms' }).click();
        await page.getByRole('link', { name: 'Build' }).nth(1).click();
        await page.locator('registration-step-list div').filter({ hasText: /^\*Do you like pretzels with your beer$/ }).first().click();
        await expect(page.locator('div').filter({ hasText: /^DemographicPackageSelectionCountryPromo Code$/ }).getByRole('combobox').first()).toHaveValue('demographic');
        await expect(page.locator('div').filter({ hasText: /^PilsnerStoutIPAWheatBelgian$/ }).getByRole('combobox').first()).toHaveValue('Wheat');
        await page.getByRole('button', { name: 'Save' }).click();
        await page.getByRole('link', { name: ' Events' }).click();
        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
    });

    test('should add promocode field to packages step on internal form', async ({ page }) => {
        await page.getByRole('link', { name: ' Forms' }).click();
        await page.getByRole('link', { name: 'Build' }).nth(1).click();
        await page.locator('#field-promo-code').dragTo(page.locator('registration-step-list #field-package-group'));
        await page.getByRole('button', { name: 'Save' }).click();
        await page.getByRole('link', { name: ' Events' }).click();
        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await page.getByRole('link', { name: ' Event Settings' }).click();
        await page.getByRole('link', { name: ' Forms' }).click();
        await page.getByRole('link', { name: 'Build' }).nth(1).click();
        await expect(page.locator('div:nth-child(3) > registration-step > div > .card-body')).toContainText('Promo Code');
        await page.getByRole('button', { name: ' Manage Forms' }).click();
        await page.getByRole('link', { name: ' Events' }).click();
        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
    });

    test('should add demographic items to exhibitor form', async ({ page }) => {
        await page.getByRole('link', { name: ' Forms' }).click();
        await page.getByRole('link', { name: 'Build' }).nth(2).click();
        await page.getByText('What is your favorite beer').dragTo(page.locator('#field-phone'));
        await page.getByText('Do you like pretzels with').dragTo(page.getByText('What is your favorite beer'));
        await page.getByRole('button', { name: 'Save' }).click();
        await page.goto('/app/main/events');
        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await page.getByRole('link', { name: ' Event Settings' }).click();
        await page.getByRole('link', { name: ' Forms' }).click();
        await page.getByRole('link', { name: 'Build' }).nth(2).click();
        await expect(page.locator('registration-step-list div').filter({ hasText: /^\*What is your favorite beer style$/ }).first()).toBeVisible();
        await expect(page.locator('registration-step-list div').filter({ hasText: /^\*Do you like pretzels with your beer$/ }).first()).toBeVisible();
        await page.getByRole('link', { name: ' Events' }).click();
        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
    });

    test('should hide demographic item based on rule on exhibitor form', async ({ page }) => {
        await page.getByRole('link', { name: ' Forms' }).click();
        await page.getByRole('link', { name: 'Build' }).nth(2).click();
        await page.locator('registration-step-list div').filter({ hasText: /^\*Do you like pretzels with your beer$/ }).first().click();
        await page.getByRole('button', { name: 'Add Rule' }).first().click();
        await page.locator('div').filter({ hasText: /^DemographicPackageSelectionCountryPromo Code$/ }).getByRole('combobox').selectOption('demographic');
        await page.locator('div').filter({ hasText: /^Do you like pretzels with your beerWhat is your favorite beer style$/ }).getByRole('combobox').selectOption('What is your favorite beer style');
        await page.locator('div').filter({ hasText: /^PilsnerStoutIPAWheatBelgian$/ }).getByRole('combobox').selectOption('Wheat');
        await page.getByRole('button', { name: 'Save' }).click();
        await page.getByRole('link', { name: ' Events' }).click();
        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await page.getByRole('link', { name: ' Event Settings' }).click();
        await page.getByRole('link', { name: ' Forms' }).click();
        await page.getByRole('link', { name: 'Build' }).nth(2).click();
        await page.locator('registration-step-list div').filter({ hasText: /^\*Do you like pretzels with your beer$/ }).first().click();
        await expect(page.locator('div').filter({ hasText: /^DemographicPackageSelectionCountryPromo Code$/ }).getByRole('combobox').first()).toHaveValue('demographic');
        await expect(page.locator('div').filter({ hasText: /^PilsnerStoutIPAWheatBelgian$/ }).getByRole('combobox').first()).toHaveValue('Wheat');
        await page.getByRole('button', { name: 'Save' }).click();
        await page.getByRole('link', { name: ' Events' }).click();
        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
    });

    test('should add promocode field to packages step on exhibitor form', async ({ page }) => {
        await page.getByRole('link', { name: ' Forms' }).click();
        await page.getByRole('link', { name: 'Build' }).nth(2).click();
        await page.locator('#field-promo-code').dragTo(page.locator('registration-step-list #field-package-group'));
        await page.getByRole('button', { name: 'Save' }).click();
        await page.getByRole('link', { name: ' Events' }).click();
        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
        await page.getByRole('link', { name: ' Event Settings' }).click();
        await page.getByRole('link', { name: ' Forms' }).click();
        await page.getByRole('link', { name: 'Build' }).nth(2).click();
        await expect(page.locator('div:nth-child(3) > registration-step > div > .card-body')).toContainText('Promo Code');
        await page.getByRole('button', { name: ' Manage Forms' }).click();
        await page.getByRole('link', { name: ' Events' }).click();
        await page.locator(`id=${eventNameLocator}`).click();
        await expect(page.locator('[id="\\#kt_app_sidebar_menu"]')).toContainText(eventName);
        await page.getByRole('link', { name: ' Dashboard' }).click();
    });

});