import { PermissionCheckerService } from 'abp-ng2-module';
import { AppSessionService } from '@shared/common/session/app-session.service';

import { Injectable } from '@angular/core';
import { AppMenu } from './app-menu';
import { AppMenuItem } from './app-menu-item';

import { EventDto } from '@shared/service-proxies/service-proxies';

@Injectable()
export class AppNavigationService {
    constructor(
        private _permissionCheckerService: PermissionCheckerService,
        private _appSessionService: AppSessionService
    ) {}

    getMenu(event?: EventDto): AppMenu {
        console.log('getmenu', event);
        return event ? this.eventMenu(event) : this.tenantMenu();
    }


    private adminMenu = () => {
       return new AppMenuItem(
                'Administration',
                '',
                'flaticon-interface-8',
                '',
                [],
                [
                    new AppMenuItem(
                        'OrganizationUnits',
                        'Pages.Administration.OrganizationUnits',
                        'flaticon-map',
                        '/app/admin/organization-units'
                    ),
                    new AppMenuItem('Roles', 'Pages.Administration.Roles', 'flaticon-suitcase', '/app/admin/roles'),
                    new AppMenuItem('Users', 'Pages.Administration.Users', 'flaticon-users', '/app/admin/users'),
                    new AppMenuItem(
                        'Languages',
                        'Pages.Administration.Languages',
                        'flaticon-tabs',
                        '/app/admin/languages',
                        ['/app/admin/languages/{name}/texts']
                    ),
                    new AppMenuItem(
                        'AuditLogs',
                        'Pages.Administration.AuditLogs',
                        'flaticon-folder-1',
                        '/app/admin/auditLogs'
                    ),
                    new AppMenuItem(
                        'Maintenance',
                        'Pages.Administration.Host.Maintenance',
                        'flaticon-lock',
                        '/app/admin/maintenance'
                    ),
                    new AppMenuItem(
                        'Subscription',
                        'Pages.Administration.Tenant.SubscriptionManagement',
                        'flaticon-refresh',
                        '/app/admin/subscription-management'
                    ),
                    new AppMenuItem(
                        'VisualSettings',
                        'Pages.Administration.UiCustomization',
                        'flaticon-medical',
                        '/app/admin/ui-customization'
                    ),
                    new AppMenuItem(
                        'WebhookSubscriptions',
                        'Pages.Administration.WebhookSubscription',
                        'flaticon2-world',
                        '/app/admin/webhook-subscriptions'
                    ),
                    new AppMenuItem(
                        'DynamicProperties',
                        'Pages.Administration.DynamicProperties',
                        'flaticon-interface-8',
                        '/app/admin/dynamic-property'
                    ),
                    new AppMenuItem(
                        'Settings',
                        'Pages.Administration.Host.Settings',
                        'flaticon-settings',
                        '/app/admin/hostSettings'
                    ),
                    new AppMenuItem(
                        'Settings',
                        'Pages.Administration.Tenant.Settings',
                        'flaticon-settings',
                        '/app/admin/tenantSettings'
                    ),
                    new AppMenuItem(
                        'Notifications',
                        '',
                        'flaticon-alarm',
                        '',
                        [],
                        [
                            new AppMenuItem(
                                'Inbox',
                                '',
                                'flaticon-mail-1',
                                '/app/notifications'
                            ),
                            new AppMenuItem(
                                'MassNotifications',
                                'Pages.Administration.MassNotification',
                                'flaticon-paper-plane',
                                '/app/admin/mass-notifications'
                            )
                        ]
                    )
                ]
            )
        // ]);
    }


    // private adminMenu = () => {
    //     return new AppMenuItem('Administration', '', 'flaticon-interface-8', '', [], [
    //         new AppMenuItem(
    //             'Dashboard',
    //             'Pages.Administration.Host.Dashboard',
    //             'flaticon-line-graph',
    //             '/app/admin/hostDashboard'
    //         ),
    //         new AppMenuItem('Dashboard', 'Pages.Tenant.Dashboard', 'flaticon-line-graph', '/app/main/dashboard'),
    //         new AppMenuItem('Tenants', 'Pages.Tenants', 'flaticon-list-3', '/app/admin/tenants'),
    //         new AppMenuItem('Editions', 'Pages.Editions', 'flaticon-app', '/app/admin/editions'),
    //         new AppMenuItem(
    //             'Administration',
    //             '',
    //             'flaticon-interface-8',
    //             '',
    //             [],
    //             [
    //                 new AppMenuItem(
    //                     'OrganizationUnits',
    //                     'Pages.Administration.OrganizationUnits',
    //                     'flaticon-map',
    //                     '/app/admin/organization-units'
    //                 ),
    //                 new AppMenuItem('Roles', 'Pages.Administration.Roles', 'flaticon-suitcase', '/app/admin/roles'),
    //                 new AppMenuItem('Users', 'Pages.Administration.Users', 'flaticon-users', '/app/admin/users'),
    //                 new AppMenuItem(
    //                     'Languages',
    //                     'Pages.Administration.Languages',
    //                     'flaticon-tabs',
    //                     '/app/admin/languages',
    //                     ['/app/admin/languages/{name}/texts']
    //                 ),
    //                 new AppMenuItem(
    //                     'AuditLogs',
    //                     'Pages.Administration.AuditLogs',
    //                     'flaticon-folder-1',
    //                     '/app/admin/auditLogs'
    //                 ),
    //                 new AppMenuItem(
    //                     'Maintenance',
    //                     'Pages.Administration.Host.Maintenance',
    //                     'flaticon-lock',
    //                     '/app/admin/maintenance'
    //                 ),
    //                 new AppMenuItem(
    //                     'Subscription',
    //                     'Pages.Administration.Tenant.SubscriptionManagement',
    //                     'flaticon-refresh',
    //                     '/app/admin/subscription-management'
    //                 ),
    //                 new AppMenuItem(
    //                     'VisualSettings',
    //                     'Pages.Administration.UiCustomization',
    //                     'flaticon-medical',
    //                     '/app/admin/ui-customization'
    //                 ),
    //                 new AppMenuItem(
    //                     'WebhookSubscriptions',
    //                     'Pages.Administration.WebhookSubscription',
    //                     'flaticon2-world',
    //                     '/app/admin/webhook-subscriptions'
    //                 ),
    //                 new AppMenuItem(
    //                     'DynamicProperties',
    //                     'Pages.Administration.DynamicProperties',
    //                     'flaticon-interface-8',
    //                     '/app/admin/dynamic-property'
    //                 ),
    //                 new AppMenuItem(
    //                     'Settings',
    //                     'Pages.Administration.Host.Settings',
    //                     'flaticon-settings',
    //                     '/app/admin/hostSettings'
    //                 ),
    //                 new AppMenuItem(
    //                     'Settings',
    //                     'Pages.Administration.Tenant.Settings',
    //                     'flaticon-settings',
    //                     '/app/admin/tenantSettings'
    //                 ),
    //                 new AppMenuItem(
    //                     'Notifications',
    //                     '',
    //                     'flaticon-alarm',
    //                     '',
    //                     [],
    //                     [
    //                         new AppMenuItem(
    //                             'Inbox',
    //                             '',
    //                             'flaticon-mail-1',
    //                             '/app/notifications'
    //                         ),
    //                         new AppMenuItem(
    //                             'MassNotifications',
    //                             'Pages.Administration.MassNotification',
    //                             'flaticon-paper-plane',
    //                             '/app/admin/mass-notifications'
    //                         )
    //                     ]
    //                 )
    //             ]
    //         ),
    //         new AppMenuItem(
    //             'DemoUiComponents',
    //             'Pages.DemoUiComponents',
    //             'flaticon-shapes',
    //             '/app/admin/demo-ui-components'
    //         ),
    //     ]);
    // }

        private tenantMenu = () => {
        return new AppMenu('MainMenu', 'MainMenu', [
            new AppMenuItem('Dashboard', 'Pages.Administration.Host.Dashboard', 'flaticon-line-graph', '/app/admin/hostDashboard'),
            new AppMenuItem('Dashboard', 'Pages.Tenant.Dashboard', 'flaticon-line-graph', '/app/main/dashboard'),
            new AppMenuItem('Tenants', 'Pages.Tenants', 'flaticon-list-3', '/app/admin/tenants'),
            new AppMenuItem('Editions', 'Pages.Editions', 'flaticon-app', '/app/admin/editions'),
            new AppMenuItem('Events', 'Pages.Tenant.Events', 'flaticon-calendar', '/app/main/events'),
            new AppMenuItem('CopyEventsAcrossTenants', 'Pages.Events.CopyEventsAcrossTenants', 'flaticon-rocket', '/app/admin/events/copy-event'),
            this.adminMenu(),
            new AppMenuItem('DemoUiComponents', 'Pages.DemoUiComponents', 'flaticon-shapes', '/app/admin/demo-ui-components')
        ]);
    }

    private eventMenu = (event: EventDto) => {

        var reportsMenu = new AppMenuItem('Reports', 'Pages.Tenant.Event.Reports', 'flaticon-graphic', '', [], [
            new AppMenuItem('Sales', 'Pages.Tenant.Event.Reports.Sales', 'la la-bar-chart', '/app/main/event/' + event.id + '/reports/sales'),
            new AppMenuItem('Revenue', 'Pages.Tenant.Event.Reports.Revenue', 'la la-money', '/app/main/event/' + event.id + '/reports/revenue'),
            new AppMenuItem('PromoCodes', 'Pages.Tenant.Event.Reports.PromoCodes', 'la la-tags', '/app/main/event/' + event.id + '/reports/promo-codes'),
            new AppMenuItem('Geographic', 'Pages.Tenant.Event.Reports.Geographic', 'la la-globe', '/app/main/event/' + event.id + '/reports/geographic'),
            new AppMenuItem('Demographics', 'Pages.Tenant.Event.Reports.Demographics', 'la la-venus-mars', '/app/main/event/' + event.id + '/reports/demographics'),
            new AppMenuItem('ShowAnalysis', 'Pages.Tenant.Event.Reports.ShowAnalysis', 'flaticon-statistics', '/app/main/event/' + event.id + '/reports/show-analysis'),
            new AppMenuItem('SMSActivity', 'Pages.Tenant.Event.Reports.SmsActivity', 'la la-comment', '/app/main/event/' + event.id + '/reports/sms-activity'),
        ]);

        if(event.settings.powerBIWorkspaceId) {
            reportsMenu.items.push(
                new AppMenuItem('Advanced', 'Pages.Tenant.Event.Reports', 'la la-star', '/app/main/event/' + event.id + '/reports/advanced')
            );
        }

        //When in the context of a single event //TODO ALL THESE PERMISSIONS
        return new AppMenu('EventMenu', 'EventMenu', [
            new AppMenuItem('Dashboard', 'Pages.Tenant.Dashboard', 'flaticon-line-graph', '/app/main/dashboard'),
            new AppMenuItem('Events', 'Pages.Tenant.Events', 'flaticon-calendar', '/app/main/events'),
            new AppMenuItem(event.name, '', 'flaticon-calendar-1', '/app/main/event/' + event.id, [], [
                new AppMenuItem('Dashboard', 'Pages.Tenant.Event.Dashboard', 'flaticon-dashboard', '/app/main/event/' + event.id + '/dashboard'),
                new AppMenuItem('Attendees', 'Pages.Tenant.Event.Attendees', 'flaticon-user', '/app/main/event/' + event.id + '/attendees'),
                new AppMenuItem('AttendeeGroups', 'Pages.Tenant.Event.AttendeeGroups', 'flaticon-users', '/app/main/event/' + event.id + '/attendee-groups'),
                new AppMenuItem('Exhibitors', 'Pages.Tenant.Event.Exhibitors', 'flaticon-suitcase', '/app/main/event/' + event.id + '/exhibitors'),
                reportsMenu,
                new AppMenuItem('Exports', 'Pages.Tenant.Event.Exports', 'flaticon-folder-2', '', [], [
                    new AppMenuItem('ExportsBySelection', 'Pages.Tenant.Event.Exports.BySelection', 'flaticon-file-1', '/app/main/event/' + event.id + '/exports/selection'),
                    new AppMenuItem('FullExport', 'Pages.Tenant.Event.Exports.Full', 'flaticon-file-2', '/app/main/event/' + event.id + '/exports/full'),
                    new AppMenuItem('Revenue', 'Pages.Tenant.Event.Exports.Revenue', 'flaticon-clipboard', '/app/main/event/' + event.id + '/exports/revenue'),
                    new AppMenuItem('Cancellations', 'Pages.Tenant.Event.Exports.Cancellations', 'flaticon-file-2', '/app/main/event/' + event.id + '/exports/cancellations'),
                    new AppMenuItem('Abandonments', 'Pages.Tenant.Event.Exports.Abandonments', 'flaticon-file', '/app/main/event/' + event.id + '/exports/abandonments'),
                ]),
                new AppMenuItem('Marketing', 'Pages.Tenant.Event.Marketing', 'flaticon-rocket', '/app/main/event/' + event.id + '/marketing'),
                new AppMenuItem('Traffic Scanning', 'Pages.Tenant.Event.TrafficScanning', 'flaticon-app', '', [], [
                    new AppMenuItem('Zones', 'Pages.Tenant.Event.TrafficScanning.Zones', 'flaticon-map', '/app/main/event/' + event.id + '/traffic-scanning/zones'),
                    new AppMenuItem('TrafficReport', 'Pages.Tenant.Event.TrafficScanning.Traffic', 'flaticon-graph', '/app/main/event/' + event.id + '/traffic-scanning/traffic'),
                    new AppMenuItem('EntranceReport', 'Pages.Tenant.Event.TrafficScanning.Entrance', 'flaticon-graph', '/app/main/event/' + event.id + '/traffic-scanning/entrance'),
                    new AppMenuItem('SessionReport', 'Pages.Tenant.Event.TrafficScanning.Session', 'flaticon-graph', '/app/main/event/' + event.id + '/traffic-scanning/content')
                ]),
                new AppMenuItem('Show App', '', 'flaticon-app', '', [], [
                    new AppMenuItem('ShowAppInfo', '', 'flaticon-map', '/app/main/event/' + event.id + '/show-app/settings'),
                    new AppMenuItem('ShowAppSessions', '', 'flaticon-graph', '/app/main/event/' + event.id + '/show-app/sessions'),
                    new AppMenuItem('ShowAppShowHours', '', 'flaticon-graph', '/app/main/event/' + event.id + '/show-app/showhours'),
                    new AppMenuItem('ShowAppRegHours', '', 'flaticon-graph', '/app/main/event/' + event.id + '/show-app/reghours')
                ]),
                new AppMenuItem('Texting', 'Pages.Tenant.Event.Texting', 'la la-mobile', '/app/main/event/' + event.id + '/texting'),
                new AppMenuItem('EventSettings', '', 'flaticon-cogwheel', '', [], [
                    new AppMenuItem('GeneralSettings', 'Pages.Tenant.Event.Settings.General', 'flaticon-tool-1', '/app/main/event/' + event.id + '/settings/general'),
                    new AppMenuItem('PaymentSettings', 'Pages.Tenant.Event.Settings.Payment', 'la la-credit-card', '/app/main/event/' + event.id + '/settings/payment'),
                    new AppMenuItem('ProductsSettings', 'Pages.Tenant.Event.Settings.Products', 'flaticon-cart', '/app/main/event/' + event.id + '/settings/products'),
                    new AppMenuItem('PricingSettings', 'Pages.Tenant.Event.Settings.Pricing', 'la la-dollar', '/app/main/event/' + event.id + '/settings/pricing'),
                    new AppMenuItem('InventorySettings', 'Pages.Tenant.Event.Settings.Inventory', 'flaticon-interface-1', '/app/main/event/' + event.id + '/settings/inventory'),
                    new AppMenuItem('PromoCodesSettings', 'Pages.Tenant.Event.Settings.PromoCodes', 'la la-tags', '/app/main/event/' + event.id + '/settings/promo-codes'),
                    new AppMenuItem('MembershipSettings', 'Pages.Tenant.Event.Settings.Membership', 'la la-share-alt', '/app/main/event/' + event.id + '/settings/membership'),
                    new AppMenuItem('DemographicsSettings', 'Pages.Tenant.Event.Settings.Demographics', 'la la-intersex', '/app/main/event/' + event.id + '/settings/demographics'),
                    new AppMenuItem('FormsSettings', 'Pages.Tenant.Event.Settings.FormManagement', 'flaticon-app', '/app/main/event/' + event.id + '/settings/forms'),
                    new AppMenuItem('EmailSettings', 'Pages.Tenant.Event.Settings.Emails', 'la la-envelope', '/app/main/event/' + event.id + '/settings/emails'),
                    new AppMenuItem('EmailCampaigns', 'Pages.Tenant.Event.Settings.EmailCampaigns', 'la la-bullhorn', '/app/main/event/' + event.id + '/settings/email-campaign'),
                    new AppMenuItem('PrintingSettings', 'Pages.Tenant.Event.Settings.Printing', 'la la-print', '/app/main/event/' + event.id + '/settings/printing'),
                    new AppMenuItem('IntegrationSettings', 'Pages.Tenant.Event.Settings.General', 'la la-print', '/app/main/event/' + event.id + '/settings/integration'),
                    new AppMenuItem('OnSite', 'Pages.Tenant.Event.Settings.General', 'la la-print', '/onsite'),
                ]),
                new AppMenuItem('SessionScanningSettings', 'Pages.Tenant.Event.Settings.SessionScanning', 'flaticon-map-location', '', [], [
                    new AppMenuItem('Sessions', 'Pages.Tenant.Event.Settings.SessionScanning', 'flaticon-placeholder-1', '/app/main/event/' + event.id + '/session-scanning'),
                    new AppMenuItem('ScannerSettings', 'Pages.Tenant.Event.Settings.SessionScanning.ConfigureScanningApp', 'flaticon-settings', '/app/main/event/' + event.id + '/session-scanning/scanner-settings')
                ])
            ]),
            this.adminMenu()
        ]);
    }


    checkChildMenuItemPermission(menuItem): boolean {
        for (let i = 0; i < menuItem.items.length; i++) {
            let subMenuItem = menuItem.items[i];

            if (subMenuItem.permissionName === '' || subMenuItem.permissionName === null) {
                if (subMenuItem.route) {
                    return true;
                }
            } else if (this._permissionCheckerService.isGranted(subMenuItem.permissionName)) {
                return true;
            }

            if (subMenuItem.items && subMenuItem.items.length) {
                let isAnyChildItemActive = this.checkChildMenuItemPermission(subMenuItem);
                if (isAnyChildItemActive) {
                    return true;
                }
            }
        }
        return false;
    }

    showMenuItem(menuItem: AppMenuItem): boolean {
        if (
            menuItem.permissionName === 'Pages.Administration.Tenant.SubscriptionManagement' &&
            this._appSessionService.tenant &&
            !this._appSessionService.tenant.edition
        ) {
            return false;
        }

        let hideMenuItem = false;

        if (menuItem.requiresAuthentication && !this._appSessionService.user) {
            hideMenuItem = true;
        }

        if (menuItem.permissionName && !this._permissionCheckerService.isGranted(menuItem.permissionName)) {
            hideMenuItem = true;
        }

        if (this._appSessionService.tenant || !abp.multiTenancy.ignoreFeatureCheckForHostUsers) {
            if (menuItem.hasFeatureDependency() && !menuItem.featureDependencySatisfied()) {
                hideMenuItem = true;
            }
        }

        if (!hideMenuItem && menuItem.items && menuItem.items.length) {
            return this.checkChildMenuItemPermission(menuItem);
        }

        return !hideMenuItem;
    }

    /**
     * Returns all menu items recursively
     */
    getAllMenuItems(): AppMenuItem[] {
        let menu = this.getMenu();
        let allMenuItems: AppMenuItem[] = [];
        menu.items.forEach((menuItem) => {
            allMenuItems = allMenuItems.concat(this.getAllMenuItemsRecursive(menuItem));
        });

        return allMenuItems;
    }

    private getAllMenuItemsRecursive(menuItem: AppMenuItem): AppMenuItem[] {
        if (!menuItem.items) {
            return [menuItem];
        }

        let menuItems = [menuItem];
        menuItem.items.forEach((subMenu) => {
            menuItems = menuItems.concat(this.getAllMenuItemsRecursive(subMenu));
        });

        return menuItems;
    }
}
