// dependencies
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
import { EventDto, AddressDto, UiCustomizationSettingsDto } from '@shared/service-proxies/service-proxies';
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
import { BehaviorSubject, Observable } from '@node_modules/rxjs';
// component under test
import { AddressInputComponent } from './address-input.component';

describe('AddressInputComponent', () => {
    let component: AddressInputComponent;
    let fixture: ComponentFixture<AddressInputComponent>;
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

        TestBed.configureTestingModule({
            imports: [NoopAnimationsModule],
            declarations: [AddressInputComponent, LocalizePipe],
            schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
            providers: [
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
            ],
        })
            .overrideComponent(AddressInputComponent, {
                set: { changeDetection: ChangeDetectionStrategy.Default },
            })
            .compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(AddressInputComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should not display the title if not set', () => {
        const titleDe = fixture.debugElement.query(By.css('[data-testID="address-input-component-title"]'));
        expect(titleDe).toBeNull();
    });

    it('should display the title if set', () => {
        let expectedValue = 'Your Address';
        component.title = expectedValue;
        fixture.detectChanges();
        let actualValue = '';
        const titleDe = fixture.debugElement.query(By.css('[data-testID="address-input-component-title"]'));
        expect(titleDe).not.toBeNull();
        const titleEl: HTMLElement = titleDe.nativeElement;
        actualValue = titleEl.textContent;
        expect(actualValue).toContain(expectedValue);
    });

    it('should be invalid by default', () => {
        const isValid = component.addressFormGroup.valid;
        expect(isValid).toBeFalsy();
    });

    it('should be valid after required fields are set', () => {
        component.addressFormGroup.setValue({
            line1: '123 Any Street',
            line2: null,
            city: 'Any Town',
            administrativeDivision: 'Texas',
            postalCode: '75028',
            country: 'United States',
        });
        let isValid = component.addressFormGroup.valid;
        expect(isValid).toBeTruthy();
    });

    it('should be invalid if line1 is null', () => {
        component.addressFormGroup.setValue({
            line1: null,
            line2: null,
            city: 'Any Town',
            administrativeDivision: 'Texas',
            postalCode: '75028',
            country: 'United States',
        });
        let isValid = component.addressFormGroup.valid;
        expect(isValid).toBeFalsy();
    });

    it('should be invalid if city is null', () => {
        component.addressFormGroup.setValue({
            line1: '123 Any Street',
            line2: null,
            city: null,
            administrativeDivision: 'Texas',
            postalCode: '75028',
            country: 'United States',
        });
        let isValid = component.addressFormGroup.valid;
        expect(isValid).toBeFalsy();
    });

    it('should be invalid if Administrative Division is null', () => {
        component.addressFormGroup.setValue({
            line1: '123 Any Street',
            line2: null,
            city: 'Any Town',
            administrativeDivision: null,
            postalCode: '75028',
            country: 'United States',
        });
        let isValid = component.addressFormGroup.valid;
        expect(isValid).toBeFalsy();
    });

    it('should be invalid if Postal Code is null', () => {
        component.addressFormGroup.setValue({
            line1: '123 Any Street',
            line2: null,
            city: 'Any Town',
            administrativeDivision: 'Texas',
            postalCode: null,
            country: 'United States',
        });
        let isValid = component.addressFormGroup.valid;
        expect(isValid).toBeFalsy();
    });

    it('should be invalid if country is null', () => {
        component.addressFormGroup.setValue({
            line1: '123 Any Street',
            line2: null,
            city: 'Any Town',
            administrativeDivision: 'Texas',
            postalCode: '75028',
            country: null,
        });
        let isValid = component.addressFormGroup.valid;
        expect(isValid).toBeFalsy();
    });

    it('should hide administrative division if country does not have states', () => {
        component.hideStates = true;
        component.addressFormGroup.setValue({
            line1: '123 Any Street',
            line2: null,
            city: 'Any Town',
            administrativeDivision: 'Texas',
            postalCode: '75028',
            country: 'Afghanistan',
        });

        fixture.detectChanges();
        const stateDe = fixture.debugElement.query(
            By.css('[data-testID="address-input-component-administrative-division"]')
        );
        expect(stateDe).toBeNull();

        const labelDe = fixture.debugElement.query(
            By.css('[data-testID="address-input-component-administrative-division-label"]')
        );
        expect(labelDe).toBeNull();
    });

    it('should fire OnChange if address is valid', () => {
        const expectedValue: AddressDto = new AddressDto({
            line1: '123 Any Street',
            line2: null,
            city: 'Any Town',
            administrativeDivision: 'Texas',
            postalCode: '75028',
            country: 'United States',
        });
        let actualValue: AddressDto;

        component.registerOnChange((address: AddressDto) => {
            actualValue = address;
        });
        component.addressFormGroup.setValue(expectedValue);
        fixture.detectChanges();
        expect(actualValue).toEqual(expectedValue);
    });

    it('should not fire OnChange if address is invalid', () => {
        const expectedValue: AddressDto = new AddressDto({
            line1: '123 Any Street',
            line2: null,
            city: 'Any Town',
            administrativeDivision: null,
            postalCode: '75028',
            country: 'United States',
        });
        let actualValue: AddressDto = null;

        component.registerOnChange((address: AddressDto) => {
            actualValue = address;
        });
        component.addressFormGroup.setValue(expectedValue);
        fixture.detectChanges();
        expect(actualValue).toBeNull();
    });

    it('should fire OnChange if address is invalid and allowIncompleteAddress is true', () => {
        const expectedValue: AddressDto = new AddressDto({
            line1: '123 Any Street',
            line2: null,
            city: 'Any Town',
            administrativeDivision: null,
            postalCode: '75028',
            country: 'United States',
        });
        let actualValue: AddressDto = null;
        component.allowIncompleteAddress = true;
        component.registerOnChange((address: AddressDto) => {
            actualValue = address;
        });
        component.addressFormGroup.setValue(expectedValue);
        fixture.detectChanges();
        expect(actualValue).toEqual(expectedValue);
    });

    it('should not fire OnChange if address disabled and allowIncompleteAddress is false', () => {
        const expectedValue: AddressDto = new AddressDto({
            line1: '123 Any Street',
            line2: null,
            city: 'Any Town',
            administrativeDivision: 'Texas',
            postalCode: '75028',
            country: 'United States',
        });
        let actualValue: AddressDto = null;

        component.setDisabledState(true);
        component.registerOnChange((address: AddressDto) => {
            actualValue = address;
        });
        component.addressFormGroup.setValue(expectedValue);
        fixture.detectChanges();
        expect(actualValue).toBeNull();
    });

    it('should fire OnChange if address disabled and allowIncompleteAddress is true', () => {
        const expectedValue: AddressDto = new AddressDto({
            line1: '123 Any Street',
            line2: null,
            city: 'Any Town',
            administrativeDivision: 'Texas',
            postalCode: '75028',
            country: 'United States',
        });
        let actualValue: AddressDto = null;

        component.allowIncompleteAddress = true;
        component.setDisabledState(true);
        component.registerOnChange((address: AddressDto) => {
            actualValue = address;
        });
        component.addressFormGroup.setValue(expectedValue);
        fixture.detectChanges();
        expect(actualValue).toEqual(expectedValue);
    });
});
