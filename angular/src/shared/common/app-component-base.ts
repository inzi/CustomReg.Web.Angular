import { PermissionCheckerService } from '@abp/auth/permission-checker.service';
import { FeatureCheckerService } from '@abp/features/feature-checker.service';
import { LocalizationService } from '@abp/localization/localization.service';
import { MessageService } from '@abp/message/message.service';
import { AbpMultiTenancyService } from '@abp/multi-tenancy/abp-multi-tenancy.service';
import { NotifyService } from '@abp/notify/notify.service';
import { SettingService } from '@abp/settings/setting.service';
import { Injector } from '@angular/core';
import { AppConsts } from '@shared/AppConsts';
import { AppUrlService } from '@shared/common/nav/app-url.service';
import { AppSessionService } from '@shared/common/session/app-session.service';
import { AppUiCustomizationService } from '@shared/common/ui/app-ui-customization.service';
import { PrimengTableHelper } from 'shared/helpers/PrimengTableHelper';
import { UiCustomizationSettingsDto, JournalEntryType, PaymentStatus } from '@shared/service-proxies/service-proxies';

import { EventDto } from '@shared/service-proxies/service-proxies';
import { EventDataService } from '@app/shared/common/event-data.service';
import { TrackingService } from '@shared/common/tracking/tracking.service';
import { Title } from '../../../node_modules/@angular/platform-browser';
import * as moment from 'moment';

export abstract class AppComponentBase {

    localizationSourceName = AppConsts.localization.defaultLocalizationSourceName;

    localization: LocalizationService;
    permission: PermissionCheckerService;
    feature: FeatureCheckerService;
    notify: NotifyService;
    setting: SettingService;
    message: MessageService;
    multiTenancy: AbpMultiTenancyService;
    appSession: AppSessionService;
    primengTableHelper: PrimengTableHelper;
    ui: AppUiCustomizationService;
    appUrlService: AppUrlService;

    tracking: TrackingService;
    titleService: Title;

    eventDataService: EventDataService;
    event: EventDto;


    getPaymentStatus(balanceDue: number): PaymentStatus {
        return balanceDue > 0 ?
                PaymentStatus.BalanceOwed :
                balanceDue < 0 ?
                    PaymentStatus.RefundDue :
                    PaymentStatus.PaidInFull;
    }

    isCreditCardTransaction(type: JournalEntryType): boolean {
        return [
            JournalEntryType.CreditCardPurchase,
            JournalEntryType.CreditCardVoid,
            JournalEntryType.CreditCardRefund,
            JournalEntryType.CreditCardAuthorize,
            JournalEntryType.CreditCardCapture
        ].indexOf(type) >= 0;
    }


    constructor(injector: Injector) {
        this.localization = injector.get(LocalizationService);
        this.permission = injector.get(PermissionCheckerService);
        this.feature = injector.get(FeatureCheckerService);
        this.notify = injector.get(NotifyService);
        this.setting = injector.get(SettingService);
        this.message = injector.get(MessageService);
        this.multiTenancy = injector.get(AbpMultiTenancyService);
        this.appSession = injector.get(AppSessionService);
        this.ui = injector.get(AppUiCustomizationService);
        this.appUrlService = injector.get(AppUrlService);
        this.primengTableHelper = new PrimengTableHelper();

        this.tracking = injector.get(TrackingService);
        this.titleService = injector.get(Title);

        this.eventDataService = injector.get(EventDataService);
        this.eventDataService.$eventChanged.subscribe(e => this.event = e);
        this.eventDataService.$eventChanged.subscribe(e => {
            let title = e ? (e.name + ' | CustomReg') : 'CustomReg';
            this.setTitle(title);
        });
    }

    flattenDeep(array) {
        return array.reduce((acc, val) =>
            Array.isArray(val) ?
            acc.concat(this.flattenDeep(val)) :
            acc.concat(val),
            []);
    }

    l(key: string, ...args: any[]): string {
        args.unshift(key);
        args.unshift(this.localizationSourceName);
        return this.ls.apply(this, args);
    }

    ls(sourcename: string, key: string, ...args: any[]): string {
        let localizedText = this.localization.localize(key, sourcename);

        if (!localizedText) {
            localizedText = key;
        }

        if (!args || !args.length) {
            return localizedText;
        }

        args.unshift(localizedText);
        return abp.utils.formatString.apply(this, this.flattenDeep(args));
    }

    isGranted(permissionName: string): boolean {
        return this.permission.isGranted(permissionName);
    }

    isGrantedAny(...permissions: string[]): boolean {
        if (!permissions) {
            return false;
        }

        for (const permission of permissions) {
            if (this.isGranted(permission)) {
                return true;
            }
        }

        return false;
    }

    s(key: string): string {
        return abp.setting.get(key);
    }

    appRootUrl(): string {
        return this.appUrlService.appRootUrl;
    }

    get currentTheme(): UiCustomizationSettingsDto {
        return this.appSession.theme;
    }

    setTitle(title: string): void {
        this.titleService.setTitle(title);
    }

    toMoment(date: Date): moment.Moment {
        return moment(date);
    }
}
