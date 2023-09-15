import { Component, ChangeDetectorRef, Injector, OnInit, OnChanges, Input, ViewChild, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { fadeInOutAnimation } from '@shared/animations/componentTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { EventServiceProxy, FormForRenderDto } from '@shared/service-proxies/service-proxies';
import { FormSubmissionDto, PaymentInformationDto, ExhibitingCompanyDetailsDto } from '@shared/service-proxies/service-proxies';
import { RenderedForm } from '../rendered-form';

import { FormRendererService } from '../form-renderer.service';
import { InventoryService } from '../inventory.service';
import { QueryParamsService } from '../query-params.service';
import { TitleAndMetaService } from '../title-and-meta.service';
import { ExhibitingCompanyService } from '../exhibiting-company.service';

import { NavigationService } from '../navigation.service';
import { ShoppingCartService } from '../shopping-cart.service';
import { FieldVisibilityService } from '@app/shared/formrenderer/field-visibility-service';
import { AnalyticsService } from '../analytics.service';
import { MemberDataService } from '@app/shared/formrenderer/member-data-service';
import { AbandonmentsService } from '@app/shared/formrenderer/abandonments.service';
import { PromoCodeDataService } from '@app/shared/formrenderer/promo-code-data.service';

import { CreditCardModalComponent } from '@app/shared/common/credit-card-modal/credit-card-modal.component';

import * as _ from 'lodash';
import { finalize, tap, pluck, buffer, map, debounceTime, filter, first } from 'rxjs/operators';
import { fromEvent, Subscription } from 'rxjs';
import { GleaninIntegrationService } from '../gleanin-integration.service';


@Component({
    selector: 'render-form',
    templateUrl: './render-form.component.html',
    styleUrls: ['./render-form.component.less'],
    animations: [fadeInOutAnimation()],
    changeDetection: ChangeDetectionStrategy.Default
})
export class RenderFormComponent extends AppComponentBase implements OnInit, OnChanges {

    get formName() { return this.renderedForm ? this.renderedForm.formName : ''; }

    private get isExhibitorReg() { return !!this.exhibitingCompany; }

    constructor(
        injector: Injector,
        private ref: ChangeDetectorRef,
        private _eventService: EventServiceProxy,
        private _formRendererService: FormRendererService,
        public navigation: NavigationService,
        public shoppingCart: ShoppingCartService,
        private exhibitingCompanyService: ExhibitingCompanyService,
        //these are not used directly, but need to be injected to be instantiated
        private _fieldVisibilityService: FieldVisibilityService,
        private _analyticsService: AnalyticsService,
        private _abandonmentsService: AbandonmentsService,
        private _inventoryService: InventoryService,
        private _queryParamsService: QueryParamsService,
        private _titleAndMetaService: TitleAndMetaService,
        private _memberDataService: MemberDataService,
        private _promoCodeDataService: PromoCodeDataService,
        private _gleanin: GleaninIntegrationService
    ) {
        super(injector);
    }

    get canRegisterWithoutPayment(): boolean { return this.isGranted('Pages.Tenant.Event.Attendees.Create'); }

    get canAddAnotherRegistrant(): boolean {
        let addingToExistingGroupRegistration = this.shoppingCart.otherFields.some(f => f.type == 'query-string' && f.key == 'groupId');
        let canAddAnotherForMultireg = this.renderedForm.settings.multiRegEnabled &&
                                        addingToExistingGroupRegistration == false &&
            this.renderedForm.settings.multiRegLimit > this.shoppingCart.registrants.length;
        return this.isExhibitorReg || canAddAnotherForMultireg;
    }

    //Must pass in one of these
    @Input() form: FormForRenderDto;
    @Input() formId: string;
    @Input() abandonmentId: string;

    @Input() exhibitingCompany: ExhibitingCompanyDetailsDto;

    @Output() formCompleted = new EventEmitter<void>();
    completed = false;

    public renderedForm: RenderedForm;

    loading = false;
    paying = false;
    registering = false;
    debugMode = false;

    @ViewChild('creditCardModal', {static: false}) creditCardModal: CreditCardModalComponent;

    poEnabled = false;

    subs: Subscription[] = [];

    reset() {
        if (this.renderedForm) {
            this.renderedForm.resetForm();
        }
        this.shoppingCart.reset();
        this.navigation.reset();
    }

    ngOnChanges() {
        if (this.form) {
            this.loading = true;
            this._formRendererService.renderForm(this.form, this.exhibitingCompany, this.abandonmentId)
                .pipe(first(),
                    finalize(() => this.loading = false))
                .subscribe(form => {
                    this.renderedForm = form;
                    this.shoppingCart.initialize(form);
                });
        } else if (this.formId) {
            this.loading = true;
            this._formRendererService.renderFormById(this.formId, this.exhibitingCompany, this.abandonmentId)
                .pipe(first(),
                    finalize(() => this.loading = false))
                .subscribe(form => {
                    this.renderedForm = form;
                    this.shoppingCart.initialize(form);
                });
        }
    }

    ngOnInit() {
        this.subs.forEach(sub => sub.unsubscribe());
        this.subs = [];

        this.subs.push(
            this.shoppingCart.registrantChanged$.subscribe(registrantBasket => {
                this.navigation.onSummary = false;
            })
        );

        this.subscribeToKeyPresses();
    }

    goToPreviousStep() {
        if (this.navigation.onSummary) {
            this.navigation.onSummary = false;
        } else {
            this.navigation.navigateToPreviousStep();
        }
        this.tracking.formNavigationMethod('previousButton');
    }

    goToNextStep() {
        this.navigation.navigateToNextStep();
        this.tracking.formNavigationMethod('nextButton');
    }

    goToCheckout() {
        this.navigation.onSummary = true;
        this.navigation.summary$.next();
        this.tracking.formNavigation('summaryPage');
        this.tracking.formNavigationMethod('nextButton');
    }

    submit() {
        if (this.shoppingCart.hasBalance) {
            this.showCreditCardModal();
        } else {
            this.register();
        }
    }

    private showCreditCardModal() {
        let paymentAmount = this.shoppingCart.grandTotal;
        let name = this.shoppingCart.registrants[0].firstLastName;
        let address = this.shoppingCart.registrants[0].registrant.address || {
            line1: '',
            line2: '',
            city: '',
            administrativeDivision: '',
            postalCode: '',
            country: '',
        };
        this.creditCardModal.show(paymentAmount, this.renderedForm.settings.currencyCode,
            name,
            'Almost Done',
            'This is the last step',
            this.shoppingCart.registrants.length > 1 ? 'Registration For<br>' + this.shoppingCart.registrants.length + ' People' : '',
            address.line1, address.line2, address.city, address.administrativeDivision, address.postalCode, address.country
        );
        this.tracking.formNavigation('paymentModal');
        this.tracking.formNavigationMethod('payButton');
    }
    submitCreditCardPayment(token: string) {
        this.paying = true;
        abp.ui.block();
        let dto = this.getFormSubmissionDto();
        dto.paymentInformation = new PaymentInformationDto({
            paymentMethod: 0,
            payment_method_token: token,
            paymentAmount: this.shoppingCart.grandTotal,
            purchaseOrderNumber: undefined
        });

        this._eventService.postFormSubmission(this.renderedForm.formId, dto)
            .pipe(
                finalize(() => {
                    this.paying = false;
                    abp.ui.unblock();
                    this.ref.detectChanges(); //bug fix after spreedly comes back.  If you lost focus then the spinner would not stop.
                }),
                tap(() => {
                    this.tracking.formNavigation('registrationComplete');
                    this.tracking.formNavigationMethod('submitPaymentButton');
                    this.tracking.track('registrationData', 'registrationComplete', null, {
                        registrantsCount: dto.registrants.length,
                        emailAddress: dto.groupReceiptEmailAddress || dto.registrants[0].emailAddress,
                        paymentAmount: dto.paymentInformation.paymentAmount
                    });
                })
            )
            .subscribe(result => {
                this.navigation.onSummary = false;
                this.navigation.done();
                this.formCompleted.emit();
                this.completed = true;
            },
                error => { this.tracking.track('submitError', error.message, error.details); });
    }

    submitPOPayment() {
        this.paying = true;
        abp.ui.block();
        let dto = this.getFormSubmissionDto();
        dto.paymentInformation = new PaymentInformationDto({
            paymentMethod: 1,
            payment_method_token: undefined,
            paymentAmount: this.shoppingCart.grandTotal,
            purchaseOrderNumber: this.renderedForm.purchaseOrderNumber.value
        });

        this._eventService.postFormSubmission(this.renderedForm.formId, dto)
            .pipe(
                finalize(() => {
                    this.paying = false;
                    abp.ui.unblock();
                }),
                tap(() => {
                    this.tracking.formNavigation('registrationComplete');
                    this.tracking.formNavigationMethod('submitPOPaymentButton');
                    this.tracking.track('registrationData', 'registrationComplete', null, {
                        registrantsCount: dto.registrants.length,
                        emailAddress: dto.groupReceiptEmailAddress || dto.registrants[0].emailAddress,
                        paymentAmount: dto.paymentInformation.paymentAmount
                    });
                })
            )
            .subscribe(result => {
                this.navigation.onSummary = false;
                this.navigation.done();
                this.formCompleted.emit();
                this.completed = true;
            },
                error => { this.tracking.track('submitError', error.message, error.details); });
    }


    private register() {
        this.registering = true;

        let dto = this.getFormSubmissionDto();

        this._eventService.postFormSubmission(this.renderedForm.formId, dto)
            .pipe(
                finalize(() => this.registering = false),
                tap(() => {
                    this.tracking.formNavigation('registrationComplete');
                    this.tracking.formNavigationMethod('registerButton');
                    this.tracking.track('registrationData', 'registrationComplete', null, {
                        registrantsCount: dto.registrants.length,
                        emailAddress: dto.groupReceiptEmailAddress || dto.registrants[0].emailAddress,
                        paymentAmount: 0
                    });
                })
            )
            .subscribe(result => {
                this.navigation.onSummary = false;
                this.navigation.done();
                this.formCompleted.emit();
                this.completed = true;
            });
    }

    private getFormSubmissionDto(): FormSubmissionDto {
        let dto = this.shoppingCart.getSubmissionDto();
        dto.exhibitingCompanyId = this.exhibitingCompany ? this.exhibitingCompany.id : null;
        dto.groupReceiptEmailAddress = this.renderedForm.groupReceiptEmailAddress.value;
        return dto;
    }
    addAnotherRegistrant() {
        this.shoppingCart.newRegistrant();
        this.navigation.navigateToFirstStep();
    }

    subscribeToKeyPresses() {
        //https://hackernoon.com/using-observables-to-make-our-app-work-with-barcode-scanners-e8a673fba625

        let MAX_INTERVAL_BETWEEN_EVENTS_IN_MS = 1000;

        let keyCode$ = fromEvent(document, 'keypress')
            .pipe(
                pluck('keyCode'),
                map(x => +x) //+ converts to number
            );

        let keyCodesBuffer$ = keyCode$
            // --(43)-(64)----(32)-----(65)-(77)-(13)--->
            .pipe(buffer(keyCode$.pipe(debounceTime(MAX_INTERVAL_BETWEEN_EVENTS_IN_MS))));
        // --([43,64])----([32])-----([65,77,13])--->

        this.subs.push(
            keyCodesBuffer$
                .pipe(
                    filter(keys => String.fromCharCode(...keys) === 'debugmode'),
                    tap(() => console.log('debugmode toggled'))
                )
                .subscribe(() => this.debugMode = !this.debugMode)
        );
    }
}
