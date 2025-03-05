import { expect, type Page } from '@playwright/test';
import { TestConfig } from './tests/shared/test-config';

class menuHelper {
  public static async PickEventAndGo(page: Page, config: TestConfig, eventGoButtonLocator: string) {
    await page.goto('/app/main/events', { waitUntil: 'load' });
    await page.locator(eventGoButtonLocator).click();

    // await page.waitForSelector('.pw-event-dashboard-getting-started', { state: 'visible' });
    // await page.waitForTimeout(500);
    // await expect(page.getByTestId('kt_header_menu_wrapper').getByRole('heading')).toContainText(config.eventName);

    // await page.waitForTimeout(500);
    // await this.expandRootEventMenu(page, config.eventSafeCssName);
    // await page.waitForTimeout(300);

    // // let's hover every visible kt-menu__item to make sure everything is expanded
    // const menuItems =
    // for (const el of await menuItems.filter(async (el) => await el.isVisible())) {
    //   await el.hover();
    // }

    // page.on('console', async (msg) => {
    //   const msgArgs = msg.args();
    //   const logValues = await Promise.all(msgArgs.map(async arg => await arg.jsonValue()));
    //   // console.log(...logValues);
    // });
  }

  public static async GetUrl(page: Page, eventid: string, menuid: string): Promise<string> {
    var result = '';
    switch (menuid) {
      case 'Dashboard':
        result = '/app/main/events/' + eventid + '/dashboard';
        break;
      case 'Attendees':
        result = '/app/main/events/' + eventid + '/attendees';
        break;
      case 'AttendeeGroups':
        result = '/app/main/events/' + eventid + '/attendee-groups';
        break;
      case 'Exhibitors':
        result = '/app/main/events/' + eventid + '/exhibitors';
        break;
      case 'EventSettings':
        result = '/app/main/events/' + eventid + '/settings';
        break;
      case 'ProductsSettings':
        result = '/app/main/events/' + eventid + '/products';
        break;
      case 'PackagesSettings':
        result = '/app/main/events/' + eventid + '/packages';
        break;
      case 'PaymentSettings':
        result = '/app/main/events/' + eventid + '/payment';
        break;
      case 'RegistrationSettings':
        result = '/app/main/events/' + eventid + '/registration';
        break;
      case 'InvetorySettings':
        result = '/app/main/events/' + eventid + '/inventory';
        break;
      case 'PromoCodesSettings':
        result = '/app/main/events/' + eventid + '/promo-codes';
        break;
      case 'DemographicsSettings':
        result = '/app/main/events/' + eventid + '/demographics';
        break;
      case 'FormsSettings':
        result = '/app/main/events/' + eventid + '/forms';
        break;
      case 'MembersSettings':
        result = '/app/main/events/' + eventid + '/members';
        break;
      case 'GeneralSettings':
        result = '/app/main/events/' + eventid + '/settings';
        break;
      default:
        result = '/app/main/events/' + eventid + '/dashboard';
        break;
    }
    return result;
  }

  public static async expandRootEventMenu(page: Page, eventSafeCssName: string) {
    var _rootMenuCSS = '.pw-menu-li-name-' + eventSafeCssName;
    await page.locator(_rootMenuCSS).click();

    var _rootMenuCSSOPEN = 'kt-menu__item--open.kt-menu__item--open.pw-menu-li-name-' + eventSafeCssName;

    if (!(await page.locator(_rootMenuCSSOPEN).isVisible())) {
      // console.log('Root Event Menu not expanded, clicking to expand', _rootMenuCSS);
      await page.locator(_rootMenuCSS).click();
      await page.waitForTimeout(500);
    }

    // console.log('Root Event Menu expanded', _rootMenuCSS, await page.locator(_rootMenuCSS).isVisible());
  }
  public static async RootVisible(page: Page, eventSafeCssName: string): Promise<boolean> {
    return await page.locator('.pw-menu-li-name-' + eventSafeCssName).isVisible();
  }
  public static async EventSettingVisible(page: Page, eventSafeCssName: string): Promise<boolean> {
    return await page.locator('.pw-menu-li-parent-' + eventSafeCssName + '-name-EventSettings').isVisible();
  }

  public static async EventSettingReady(page: Page, eventSafeCssName: string): Promise<boolean> {
    return (await this.EventSettingVisible(page, eventSafeCssName)) && (await this.RootVisible(page, eventSafeCssName));
  }

  public static async expandEventSettings(page: Page, eventSafeCssName: string) {
    var _eventSettingsMenuCSS = '.pw-menu-li-parent-' + eventSafeCssName + '-name-EventSettings';
    var _eventSettingsMenuCSSOpen = 'pw-menu-li-parent-' + eventSafeCssName + '-name-EventSettings';
    // console.log('looking for _eventSettingsMenuCSS', _eventSettingsMenuCSS);
    // console.log('looking for _eventSettingsMenuCSSOpen', _eventSettingsMenuCSSOpen);

    // while (!(await page.locator(_eventSettingsMenuCSS).isVisible())) {
    //   console.log('Event Settings not visible, expanding root');
    //   await this.expandRootEventMenu(page, eventSafeCssName);
    //   await page.waitForTimeout(500);
    // }

    //kt-menu__item kt-menu__item--submenu kt-menu__item--open kt-menu__item--active pw-menu-li-parent-2024-05-06-12-25-42-event-name-EventSettings ng-star-inserted

    // var count = 0;
    // while (!((await page.locator(_eventSettingsMenuCSSOpen).isVisible()) || count < 10)) {
    //   // console.log('Event Settings not expanded, clicking to expand', _eventSettingsMenuCSSOpen);
    //   await page.locator(_eventSettingsMenuCSS).click();
    //   await page.waitForTimeout(500);
    //   count++;
    // }
    await page.locator(_eventSettingsMenuCSS).click();
  }

  public static async waitForDashboard(page: Page, eventSafeCssName: string) {
    this.expandRootEventMenu(page, eventSafeCssName);

    var _dashboard = await page.locator('.pw-menu-li-parent-' + eventSafeCssName + '-name-Dashboard');

    while (!(await page.locator('.pw-menu-parent-' + eventSafeCssName + '-name-Dashboard').isVisible())) {
      await page.waitForTimeout(50);
      _dashboard = await page.locator('.pw-menu-parent-' + eventSafeCssName + '-name-Dashboard');
    }

    return _dashboard;
  }

  public static async goMenuItem(page: Page, stringToClick: string, eventSafeCssName: string, eventid: string) {
    let url = await this.GetUrl(page, eventid, stringToClick);
    // console.log('goMenuItem', stringToClick, url);
    await page.goto(url, { waitUntil: 'load' });
    // await page.waitForLoadState('networkidle');
  }

  public static async openMenuItem(stringToClick: string, page: Page, eventSafeCssName: string, parentMenu?: string, eventid?: string) {
    // console.log('openMenuItem', stringToClick);
    if (!parentMenu) {
      parentMenu = eventSafeCssName;
    }
    var _menuLIItemCSS = '.' + (await this.getMenuLiItemCssClass(stringToClick, parentMenu));
    var _menuAItemCSS = '.' + (await this.getMenuItemCssClass(stringToClick, parentMenu));
    // console.log('openMenuItem', _menuLIItemCSS);
    // console.log('openMenuItem', _menuAItemCSS);
    // var url = await page.locator(_menuAItemCSS).getAttribute('href');
    // // console.log('openMenuItem', stringToClick, url);
    // if (url) {
    //   await page.goto(url, { waitUntil: 'load' });
    // }
    await this.expandEventSettings(page, eventSafeCssName);
    await page.waitForTimeout(500);
    // while (!(await page.locator(_menuLIItemCSS).isVisible())) {
    //   // while (!await page.locator(_menuLIItemCSS).isVisible() && !await this.EventSettingReady(page, eventSafeCssName)) {
    //   await this.expandEventSettings(page, eventSafeCssName);
    //   await page.waitForTimeout(300);
    // }
    await page.waitForTimeout(50);
    // console.log('openMenuItem clicking', stringToClick);
    // await page.locator(_menuLIItemCSS).click();
    await page.locator(_menuAItemCSS).click();
    await page.waitForTimeout(50);
  }

  public static async getMenuLiItemCssClass(item: string, parentItem?: string) {
    let result = 'pw-menu-li-';
    if (!!parentItem) {
      result += 'parent-' + parentItem + '-';
    }
    result += 'name-' + item;
    // result = await this.nameToSafeClassName(result);
    return result;
  }
  public static async getMenuItemCssClass(item: string, parentItem?: string) {
    let result = 'pw-menu-';
    if (parentItem) {
      result += 'parent-' + parentItem + '-';
    }
    result += 'name-' + item;
    // result = await this.nameToSafeClassName(result);
    return result;
  }
  public static async nameToSafeClassName(name: string) {
    return name.replace(/[^a-zA-Z0-9]/g, '-');
  }

  public static async saveAndWaitForSuccess(page: Page, className: string) {
    await page.locator(className).scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.locator(className).click();
  }

  public static async buildOpen(page: Page, nth: number = 0) {
    await page.waitForTimeout(500);
    if (nth > 0) {
      await page.locator('.pw-form-build').nth(nth).click();
      //await page.getByRole('link', { name: 'Build' }).nth(nth).click();
    } else {
      await page.locator('.pw-form-build').first().click();
      //await page.getByRole('link', { name: 'Build' }).first().click();
    }
    await page.waitForSelector('.workspace-container', { state: 'visible' });
  }

  public static async buildSave(page: Page) {
    await page.locator('.pw-forms-build-save').scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.locator('.pw-forms-build-save').click();
    // await page.waitForSelector('.pw-notify-ok');
  }

  public static async buildManageForms(page: Page) {
    await page.waitForTimeout(500);
    await page.locator('.pw-btn-forms-builder-manage').click();
    page.waitForSelector('.pq-form-edit-page', { state: 'visible' });
    await page.waitForTimeout(500);
  }

  public static async buildSaveAndGoToManageForms(page: Page) {
    await this.buildSave(page);
    await page.waitForTimeout(500);
    await this.buildManageForms(page);
    await page.waitForTimeout(500);
  }
}

export default menuHelper;
