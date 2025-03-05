import { async, ComponentFixture, TestBed, ComponentFixtureAutoDetect } from '@angular/core/testing';
import {
    ChangeDetectionStrategy,
    Component,
    CUSTOM_ELEMENTS_SCHEMA,
    DebugElement,
    NO_ERRORS_SCHEMA,
} from '@angular/core';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { LocalizePipe } from '@shared/common/pipes/localize.pipe';
import {
    PermissionCheckerService,
    FeatureCheckerService,
    LocalizationService,
    MessageService,
    AbpMultiTenancyService,
    NotifyService,
    SettingService,
} from 'abp-ng2-module';
import { AppSessionService } from '@shared/common/session/app-session.service';
import {
    EventDto,
    EventServiceProxy,
    CopyEventToTenantDto,
    EntityDto,
    UiCustomizationSettingsDto,
    IThemeSettingsDto,
    IThemeLayoutSettingsDto,
    RegistrantServiceProxy,
    PagedResultDtoOfRegistrantListDto,
} from '@shared/service-proxies/service-proxies';
import { AppUiCustomizationService } from '@shared/common/ui/app-ui-customization.service';
import { AppUrlService } from '@shared/common/nav/app-url.service';
import { TrackingService } from '@shared/common/tracking/tracking.service';
import { By, Title } from '@angular/platform-browser';
import { EventDataService } from '@app/shared/common/event-data.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { NgxSpinnerTextService } from '@app/shared/ngx-spinner-text.service';
import { ActivatedRoute } from '@angular/router';
import { CriService } from '@shared/common/cri/cri.service';
// import { PricingService } from '@shared/common/pricing/pricing.service';
// import { NotifyServiceExtended } from '@shared/common/notifyServiceExtended/NotifyServiceExtended';
import { BehaviorSubject, Observable, Subject } from '@node_modules/rxjs';
// component under test
import { GlobalAttendeeSearchComponent } from './global-attendee-search.component';

describe('GlobalAttendeeSearchComponent', () => {
    let component: GlobalAttendeeSearchComponent;
    let fixture: ComponentFixture<GlobalAttendeeSearchComponent>;
    // define mock services need by AppComponentBase and this component
    let localizationServiceMock: jasmine.SpyObj<LocalizationService>;
    let permissionCheckerServiceMock: jasmine.SpyObj<PermissionCheckerService>;
    let featureCheckerServiceMock: jasmine.SpyObj<FeatureCheckerService>;
    let settingServiceMock: jasmine.SpyObj<SettingService>;
    // let notifyServiceExtendedMock: jasmine.SpyObj<NotifyServiceExtended>;
    let messageServiceMock: jasmine.SpyObj<MessageService>;
    let abpMultiTenancyServiceMock: jasmine.SpyObj<AbpMultiTenancyService>;
    let appSessionServiceMock: jasmine.SpyObj<AppSessionService>;
    let appUiCustomizationServiceMock: jasmine.SpyObj<AppUiCustomizationService>;
    let appUrlServiceMock: jasmine.SpyObj<AppUrlService>;
    let trackingServiceMock: jasmine.SpyObj<TrackingService>;
    let titleServiceMock: jasmine.SpyObj<Title>;
    let eventDataServiceMock: jasmine.SpyObj<EventDataService>;
    // let pricingServiceMock: jasmine.SpyObj<PricingService>;
    let ngxSpinnerServiceMock: jasmine.SpyObj<NgxSpinnerService>;
    let ngxSpinnerTextServiceMock: jasmine.SpyObj<NgxSpinnerTextService>;
    let activatedRouteMock: jasmine.SpyObj<ActivatedRoute>;
    let criServiceMock: jasmine.SpyObj<CriService>;
    // define mock services the component imports
    let registrantServiceProxyMock: jasmine.SpyObj<RegistrantServiceProxy>;

    beforeEach(() => {
        // create mock services with the methods that are used by app-component-base and this component
        localizationServiceMock = jasmine.createSpyObj('LocalizationService', ['localize', 'getSource']);
        permissionCheckerServiceMock = jasmine.createSpyObj('PermissionCheckerService', ['isGranted']);
        featureCheckerServiceMock = jasmine.createSpyObj('FeatureCheckerService', ['get', 'getValue', 'isEnabled']);
        settingServiceMock = jasmine.createSpyObj('SettingService', ['get']);
        // notifyServiceExtendedMock = jasmine.createSpyObj('NotifyServiceExtended', ['info', 'success', 'warn', 'error']);
        messageServiceMock = jasmine.createSpyObj('MessageService', ['info', 'success', 'warn', 'error', 'confirm']);
        abpMultiTenancyServiceMock = jasmine.createSpyObj('AbpMultiTenancyService', ['isEnabled']);
        appSessionServiceMock = jasmine.createSpyObj('AppSessionService', ['theme']);
        appSessionServiceMock.theme = new UiCustomizationSettingsDto({
            baseSettings: {
                layout: {
                    layoutType: 'fluid',
                    darkMode: false,
                    init: function (_data?: any): void {
                        throw new Error('Function not implemented.');
                    },
                    toJSON: function (data?: any) {
                        throw new Error('Function not implemented.');
                    },
                },
                theme: '',
                header: undefined,
                subHeader: undefined,
                menu: undefined,
                footer: undefined,
                init: function (_data?: any): void {
                    throw new Error('Function not implemented.');
                },
                toJSON: function (data?: any) {
                    throw new Error('Function not implemented.');
                },
            },
            isLeftMenuUsed: true,
            isTopMenuUsed: false,
            isTabMenuUsed: false,
            allowMenuScroll: false,
        });

        appUiCustomizationServiceMock = jasmine.createSpyObj('AppUiCustomizationService', ['init']);
        appUrlServiceMock = jasmine.createSpyObj('AppUrlService', ['appRootUrl']);
        trackingServiceMock = jasmine.createSpyObj('TrackingService', [
            'track',
            'formNavigation',
            'formNavigationMethod',
        ]);
        titleServiceMock = jasmine.createSpyObj('Title', ['setTitle']);
        eventDataServiceMock = jasmine.createSpyObj('EventDataService', ['getEvent']);
        // create an observable on the eventDataServiceMock so the app-component-base can use it
        eventDataServiceMock.$eventChanged = new BehaviorSubject<EventDto>(null);
        // pricingServiceMock = jasmine.createSpyObj('PricingService', ['initialize']);
        ngxSpinnerServiceMock = jasmine.createSpyObj('NgxSpinnerService', ['show', 'hide']);
        ngxSpinnerTextServiceMock = jasmine.createSpyObj('NgxSpinnerTextService', ['setText']);
        activatedRouteMock = jasmine.createSpyObj('ActivatedRoute', ['root']);
        criServiceMock = jasmine.createSpyObj('CriService', ['noop']);
        // create mock services the component imports
        registrantServiceProxyMock = jasmine.createSpyObj('RegistrantServiceProxy', ['getRegistrants']);

        TestBed.configureTestingModule({
            imports: [NoopAnimationsModule],
            declarations: [GlobalAttendeeSearchComponent, LocalizePipe],
            schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
            providers: [
                // provide overrides for mock services used by app-component-base
                { provide: ComponentFixtureAutoDetect, useValue: true },
                { provide: LocalizationService, useValue: localizationServiceMock },
                { provide: PermissionCheckerService, useValue: permissionCheckerServiceMock },
                { provide: FeatureCheckerService, useValue: featureCheckerServiceMock },
                { provide: SettingService, useValue: settingServiceMock },
                // { provide: NotifyServiceExtended, useValue: messageServiceMock },
                { provide: MessageService, useValue: messageServiceMock },
                { provide: AbpMultiTenancyService, useValue: abpMultiTenancyServiceMock },
                { provide: AppSessionService, useValue: appSessionServiceMock },
                { provide: AppUiCustomizationService, useValue: appUiCustomizationServiceMock },
                { provide: AppUrlService, useValue: appUrlServiceMock },
                { provide: TrackingService, useValue: trackingServiceMock },
                { provide: Title, useValue: titleServiceMock },
                { provide: EventDataService, useValue: eventDataServiceMock },
                // { provide: PricingService, useValue: pricingServiceMock },
                { provide: NgxSpinnerService, useValue: ngxSpinnerServiceMock },
                { provide: NgxSpinnerTextService, useValue: ngxSpinnerTextServiceMock },
                { provide: ActivatedRoute, useValue: activatedRouteMock },
                { provide: CriService, useValue: criServiceMock },
                // provide overrides for mock services used by component under test
                { provide: RegistrantServiceProxy, useValue: registrantServiceProxyMock },
            ],
        })
            .overrideComponent(GlobalAttendeeSearchComponent, {
                set: { changeDetection: ChangeDetectionStrategy.Default },
            })
            .compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(GlobalAttendeeSearchComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should not make call to getRegistrants if no fields are filled', () => {
        let searchButtonEl: HTMLButtonElement = fixture.debugElement.query(
            By.css('[data-testId="global-attendee-search-button"]')
        ).nativeElement;
        searchButtonEl.click();
        expect(registrantServiceProxyMock.getRegistrants).not.toHaveBeenCalled();
    });

    it('should display no registrants found if none are returned', () => {
        let result: Subject<PagedResultDtoOfRegistrantListDto> = new Subject();
        result.next(
            new PagedResultDtoOfRegistrantListDto({
                totalCount: 0,
                items: [],
            })
        );
        registrantServiceProxyMock.getRegistrants.and.returnValue(result.asObservable());

        let firstNameInputEl: HTMLInputElement = fixture.debugElement.query(
            By.css('[data-testId="global-attendee-search-firstName"]')
        ).nativeElement;
        firstNameInputEl.value = 'Thorn';
        firstNameInputEl.dispatchEvent(new Event('input'));
        fixture.detectChanges();
        let searchButtonEl: HTMLButtonElement = fixture.debugElement.query(
            By.css('[data-testId="global-attendee-search-button"]')
        ).nativeElement;
        searchButtonEl.click();
        fixture.detectChanges();
        let registrantsEl: HTMLElement = fixture.debugElement.query(
            By.css('[data-testId="global-attendee-search-no-registrants"]')
        ).nativeElement;
        expect(registrantsEl).not.toBeNull();
    });
});
