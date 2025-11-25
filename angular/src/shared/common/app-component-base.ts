import {
    PermissionCheckerService,
    FeatureCheckerService,
    LocalizationService,
    MessageService,
    AbpMultiTenancyService,
    NotifyService,
    SettingService,
} from 'abp-ng2-module';
import { Component, Injector, OnDestroy, OnInit } from '@angular/core';
import { AppConsts } from '@shared/AppConsts';
import { AppUrlService } from '@shared/common/nav/app-url.service';
import { AppSessionService } from '@shared/common/session/app-session.service';
import { AppUiCustomizationService } from '@shared/common/ui/app-ui-customization.service';
import { PrimengTableHelper } from 'shared/helpers/PrimengTableHelper';
import { UiCustomizationSettingsDto, JournalEntryType, PaymentStatus } from '@shared/service-proxies/service-proxies';
import { NgxSpinnerService } from 'ngx-spinner';
import { NgxSpinnerTextService } from '@app/shared/ngx-spinner-text.service';

import { EventDto } from '@shared/service-proxies/service-proxies';
import { EventDataService } from '@app/shared/common/event-data.service';
import { TrackingService } from '@shared/common/tracking/tracking.service';
import { Title } from '../../../node_modules/@angular/platform-browser';
import { UtilsModule } from '@shared/utils/utils.module';
import { ActivatedRoute } from '@angular/router';
import { CriService } from '@shared/common/cri/cri.service';
import { criDTFormats } from '@shared/AppEnums';

import { PricingService } from '@shared/common/pricing/pricing.service';
import { NotifyServiceExtended} from './notifyServiceExtended/NotifyServiceExtended';

interface AbpEventSubscription {
    eventName: string;
    callback: (...args: any[]) => void;
}

@Component({
    template: '',
})
export abstract class AppComponentBase implements OnDestroy, OnInit {
    localizationSourceName = AppConsts.localization.defaultLocalizationSourceName;

    localization: LocalizationService;
    permission: PermissionCheckerService;
    feature: FeatureCheckerService;
    notify: NotifyServiceExtended;
    setting: SettingService;
    message: MessageService;
    multiTenancy: AbpMultiTenancyService;
    appSession: AppSessionService;
    primengTableHelper: PrimengTableHelper;
    ui: AppUiCustomizationService;
    appUrlService: AppUrlService;
    spinnerService: NgxSpinnerService;
    eventSubscriptions: AbpEventSubscription[] = [];

    tracking: TrackingService;
    titleService: Title;

    eventDataService: EventDataService;
    event: EventDto;

    pricingService: PricingService;

    activatedRoute: ActivatedRoute;
    private ngxSpinnerTextService: NgxSpinnerTextService;

    criService: CriService;
    public criDTFormats: typeof criDTFormats;

    ngOnInit(): void {
        //console.log('app component base', this.activatedRoute.data);
    }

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

    constructor(
        injector: Injector,
//        private _activatedRoute: ActivatedRoute
        ) {
        this.localization = injector.get(LocalizationService);
        this.permission = injector.get(PermissionCheckerService);
        this.feature = injector.get(FeatureCheckerService);
        this.notify = injector.get(NotifyServiceExtended);
        this.setting = injector.get(SettingService);
        this.message = injector.get(MessageService);
        this.multiTenancy = injector.get(AbpMultiTenancyService);
        this.appSession = injector.get(AppSessionService);
        this.ui = injector.get(AppUiCustomizationService);
        this.appUrlService = injector.get(AppUrlService);
        this.primengTableHelper = new PrimengTableHelper();
        this.spinnerService = injector.get(NgxSpinnerService);
        this.ngxSpinnerTextService = injector.get(NgxSpinnerTextService);
        this.activatedRoute = injector.get(ActivatedRoute);
        this.tracking = injector.get(TrackingService);
        this.titleService = injector.get(Title)

        this.eventDataService = injector.get(EventDataService);
        this.eventDataService.$eventChanged.subscribe(e => this.event = e);
        this.eventDataService.$eventChanged.subscribe(e => {
            let title = e ? (e.name + ' | CustomReg') : 'CustomReg';
            this.setTitle(title);
        });
        this.criService= injector.get(CriService);
        this.criDTFormats= criDTFormats;
        
        this.pricingService = injector.get(PricingService);
    }

    get currentTheme(): UiCustomizationSettingsDto {
        return this.appSession.theme;
    }

    get containerClass(): string {
        if (this.appSession.theme.baseSettings.layout.layoutType === 'fluid') {
            return 'app-container container-fluid';
        } else if (this.appSession.theme.baseSettings.layout.layoutType === 'fixed' || this.appSession.theme.baseSettings.layout.layoutType === 'fluid-xxl') {
            return 'app-container container-xxl';
        }

        return 'app-container container';
    }

    ngOnDestroy(): void {
        this.unSubscribeAllEvents();
    }

    flattenDeep(array) {
        return array.reduce(
            (acc, val) => (Array.isArray(val) ? acc.concat(this.flattenDeep(val)) : acc.concat(val)),
            []
        );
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

    showMainSpinner(text?: string): void {
        this.ngxSpinnerTextService.setText(text);
        this.spinnerService.show();
    }

    hideMainSpinner(text?: string): void {
        this.spinnerService.hide();
    }

    setTitle(title: string): void {
        this.titleService.setTitle(title);
    }

    protected subscribeToEvent(eventName: string, callback: (...args: any[]) => void): void {
        abp.event.on(eventName, callback);
        this.eventSubscriptions.push({
            eventName,
            callback,
        });
    }

    private unSubscribeAllEvents() {
        this.eventSubscriptions.forEach((s) => abp.event.off(s.eventName, s.callback));
        this.eventSubscriptions = [];
    }
}
