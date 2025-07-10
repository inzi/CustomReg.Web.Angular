import { Component, Input, OnChanges, OnDestroy, Injector, ViewChild, ElementRef, Output, EventEmitter, OnInit } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { RegistrantServiceProxy, RegistrantListDto, RegistrantEditDto, RegistrantDto, JournalEntryEditDto, JournalEntryListDto, RegistrantStatus, PaymentStatus, EnumProductType, JournalEntryType, EmailTemplateListDto } from '@shared/service-proxies/service-proxies';

import * as _ from 'lodash';
import { EditRegistrantModalComponent } from '@app/shared/common/edit-registrant-modal/edit-registrant-modal.component';
import { SendEmailModalComponent } from '@app/main/event/attendees/send-email-modal/send-email-modal.component';
import { finalize, tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { fadeInOutAnimation } from '@shared/animations/componentTransition';
import { EntityTypeHistoryModalComponent } from '@app/shared/common/entityHistory/entity-type-history-modal.component';

import { v4 as uuidv4 } from 'uuid';


@Component({
    selector: 'registrant-details',
    templateUrl: './registrant-details.component.html',
    styleUrls: ['./registrant-details.component.less'],
    animations: [fadeInOutAnimation()]
})
export class RegistrantDetailsComponent extends AppComponentBase implements OnInit, OnChanges {

    loading = false;
    refreshProducts: boolean = false;
    @Input() registrant: RegistrantListDto;
    @Input() emailTemplates: EmailTemplateListDto[] = [];

    @Output() onModified: EventEmitter<RegistrantListDto> = new EventEmitter<RegistrantListDto>();
    @Output() onDeleted: EventEmitter<RegistrantListDto> = new EventEmitter<RegistrantListDto>();

    registrantDetails: RegistrantDto;

    @ViewChild('editRegistrantModal') editRegistrantModal: EditRegistrantModalComponent;
    @ViewChild('sendEmailModal') sendEmailModal: SendEmailModalComponent;

    fileUploadsCollapsed = true;
    registrantDetailsCollapsed = false;
    registrantBarCodesCollapsed = true;
    barcodeType = 'QR';
    barcodeUrl: string;
    showbarcode: boolean = false;

    @ViewChild('entityTypeHistoryModal', { static: true }) entityTypeHistoryModal: EntityTypeHistoryModalComponent;
    _entityTypeFullName = 'CustomReg.RegistrationEvents.Registrants.Registrant';
    entityHistoryEnabled = false;

    editingPromoCode = false;
    cashPriceDue: number = 0;
    hideZeroDollarItems = true;
    showFeeMenuItems = false;

    ngOnInit() {
        this.setIsEntityHistoryEnabled();
        
        // Set showbarcode based on impersonation conditions
        const abpSession = (abp as any).session;
        this.showbarcode = abpSession.impersonatorTenantId === null && abpSession.impersonatorUserId !== null;
    }

    private setIsEntityHistoryEnabled(): void {
        let customSettings = (abp as any).custom;
        this.entityHistoryEnabled = customSettings.EntityHistory && customSettings.EntityHistory.isEnabled &&
            this.isGranted('Pages.Administration.AuditLogs') &&
            _.filter(customSettings.EntityHistory.enabledEntities, entityType => entityType === this._entityTypeFullName).length === 1;
    }

    showHistory(): void {
        this.entityTypeHistoryModal.show({
            entityId: this.registrant.id.toString(),
            entityTypeFullName: this._entityTypeFullName,
            entityTypeDescription: this.registrantDetails.firstLastName
        });
    }

    ngOnChanges() {
        console.log('registrant details registrant ngOnChanges');
        if (this.registrant) {
            this.getRegistrant();
        }
    }

    getRegistrant(): void {
        this.loading = true;
        this._registrantService.getRegistrant(this.registrant.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.registrantDetails = result;
                //console.log('got registrant', this.registrantDetails.salesLedger);
                this.reCalculateSalesLedger(this.registrantDetails.salesLedger.entriesIncludingGroupEntries);
 
                // Object.assign(this.registrant, this.registrantDetails); //update grid list item
                this.fetchBarcode();
            });
    }

    editDetails() {
        this.editRegistrantModal.show(this.registrantDetails);
    }

    addGuest() {
        let guest = new RegistrantDto();
        guest.id = uuidv4();
        guest.parentRegistrantId = this.registrantDetails.id;
        guest.relationshipToParentRegistrant = 'Guest';
        this.editRegistrantModal.title = this.l('AddGuest');
        this.editRegistrantModal.show(guest);
    }

    clone() {
        let clone = new RegistrantDto();
        Object.assign(clone, this.registrantDetails);
        clone.id = uuidv4();
        this.editRegistrantModal.title = this.l('Clone');
        this.editRegistrantModal.show(clone);
    }

    modifiedDetails(registrant: RegistrantListDto): void {
        console.log('modifiedDetails fired');
        this.loading = true;
        this._registrantService.getRegistrant(this.registrant.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.registrantDetails = result;
                Object.assign(this.registrant, this.registrantDetails);
                this.onModified.emit(this.registrant);
                this.editRegistrantModal.title = null; //reset this
            });
    }

    updateStatus(registrant: RegistrantDto): void {
        Object.assign(this.registrant, registrant);
        Object.assign(this.registrantDetails, registrant);
        this.onModified.emit(this.registrant);
    }

    printed() {
        this.registrant.verified = true;
        this.registrant.status = RegistrantStatus.Verified;
        this.onModified.emit(this.registrant);
    }

    sendConfirmationEmail() {
        if (!this.registrantDetails.emailAddress) {
            this.message.error(this.l('NoEmailAddressYet'));
        } else {
            this.message.confirm(
                this.l('SendRegistrantConfirmationEmailWarningMessage', this.registrantDetails.emailAddress),'',
                isConfirmed => {
                    if (isConfirmed) {
                        this.loading = true;
                        this._registrantService.sendConfirmationEmail(this.registrantDetails.id, undefined, undefined)
                            .subscribe((result) => {
                                this.notify.success(this.l('RegistrantConfirmationEmailSent'));
                                this.getRegistrant();
                            });
                    }
                }
            );
        }
    }

    sendMeConfirmationEmail() {
        let email = this.appSession.user.emailAddress;

        if (!email) {
            this.message.error(this.l('NoEmailAddressYet'));
        } else {
            this.message.confirm(
                this.l('SendRegistrantConfirmationEmailWarningMessage', email),'',
                isConfirmed => {
                    if (isConfirmed) {
                        this.loading = true;
                        this._registrantService.sendConfirmationEmail(this.registrantDetails.id, undefined, email)
                            .subscribe((result) => {
                                this.notify.success(this.l('RegistrantConfirmationEmailSent'));
                                this.getRegistrant();
                            });
                    }
                }
            );
        }
    }

    sendEventEmail() {
        if (!this.registrantDetails.emailAddress) {
            this.message.error(this.l('NoEmailAddressYet'));
        } else {
            this.sendEmailModal.show(this.registrantDetails.id, this.registrantDetails.firstLastName);
        }
    }

    delete() {
        this.message.confirm(
            'Consider changing status instead.  This will remove all data for this attendee and should only be used to clean up bad data.',
            'Really Delete?',
            isConfirmed => {
                if (isConfirmed) {
                    this._registrantService.deleteRegistrant(this.registrantDetails.id, undefined)
                        .subscribe(() => {
                            this.notify.success('DeletedSuccessfully');
                            this.registrantDetails = null;
                            this.onDeleted.emit();
                        });
                }
            }
        );
    }


    constructor(
        injector: Injector,
        private _registrantService: RegistrantServiceProxy
    ) {
        super(injector);
        this.showFeeMenuItems = this.event.settings.enableServiceFee || this.event.settings.enableTaxationFee;

    }


    togglehideZeroDollarItems() {   
        this.hideZeroDollarItems = !this.hideZeroDollarItems;
    }

    toggleRegistrantBarCodes() {
        this.registrantBarCodesCollapsed = !this.registrantBarCodesCollapsed;
        if (!this.registrantBarCodesCollapsed) {
            this.fetchBarcode();
        }
    }

    onBarcodeTypeChange(event: any) {
        this.barcodeType = event.target.value;
        this.fetchBarcode();
    }

    fetchBarcode() {
        this._registrantService.getBarcodeForRegistrant(this.registrant.id, this.barcodeType)
            .subscribe((result) => {
                this.barcodeUrl = result;
            });
    }

    applyPromoCode(code: string) {
        this.message.confirm(
            'This will add the promo code to their record and apply discounts as neccessary','',     
            result => {
                if (result) {
                    this.loading = true;
                    this._registrantService.applyPromoCode(this.registrant.id, code)
                        .pipe(finalize(() => this.loading = false))
                        .subscribe(() => {
                            this.getRegistrant();
                            this.editingPromoCode = false;
                        });
                }
            });
    }

    //payment

    addPayment(registrant: RegistrantListDto): (payment: JournalEntryEditDto, token?: string) => Observable<JournalEntryListDto> {
        if (this.isGranted('Pages.Tenant.Event.Attendees.Payment.Add')) {
            return (payment: JournalEntryEditDto, token?: string) => {
                return this._registrantService.addPayment(registrant.id, payment, token)
                .pipe(finalize(() => 
                    this.getRegistrant()
                ));
            };
        } else {
            return undefined;
        }
    }

    editPayment(registrant: RegistrantListDto): (id: string, payment: JournalEntryEditDto) => Observable<void> {
        if (this.isGranted('Pages.Tenant.Event.Attendees.Payment.Refund')) {
            return (id: string, payment: JournalEntryEditDto) => {
                console.log('editPayment');

                return this._registrantService.updatePayment(registrant.id, id, payment)
                .pipe(finalize(() => 
                    this.getRegistrant()
                ));
            };
        } else {
            return undefined;
        }
    }

    deletePayment(registrant: RegistrantListDto): (id: string) => Observable<void> {
        if (this.isGranted('Pages.Tenant.Event.Attendees.Payment.Refund')) {
            return (id: string) => {
                console.log('deletePayment');

                return this._registrantService.deletePayment(registrant.id, id)
                .pipe(finalize(() => 
                    this.getRegistrant()
                ));
            };
        } else {
            return undefined;
        }
    }

    voidPayment(registrant: RegistrantListDto): (id: string) => Observable<JournalEntryListDto> {
        if (this.isGranted('Pages.Tenant.Event.Attendees.Payment.Refund')) {
            return (id: string) => {
                console.log('voidPayment');

                return this._registrantService.voidPayment(registrant.id, id)
                .pipe(finalize(() => 
                    this.getRegistrant()
                ));
            };
        } else {
            return undefined;
        }
    }

    refundPayment(registrant: RegistrantListDto): (id: string) => Observable<JournalEntryListDto> {
        if (this.isGranted('Pages.Tenant.Event.Attendees.Payment.Refund')) {
            return (id: string) => {
                console.log('refundPayment');

                return this._registrantService.refundFullPayment(registrant.id, id)
                .pipe(finalize(() => 
                    this.getRegistrant()
                ));
            };
        } else {
            return undefined;
        }
    }

    refundPartialPayment(registrant: RegistrantListDto): (id: string, amount: number) => Observable<JournalEntryListDto> {
        if (this.isGranted('Pages.Tenant.Event.Attendees.Payment.Refund')) {
            return (id: string, amount: number) => {
                console.log('refundPartialPayment');

                return this._registrantService.refundPartialPayment(registrant.id, id, amount)
                .pipe(finalize(() => 
                    this.getRegistrant()
                ));
            };
        } else {
            return undefined;
        }
    }

    capturePaymentAuthorization(registrant: RegistrantListDto): (id: string) => Observable<JournalEntryListDto> {
        if (this.isGranted('Pages.Tenant.Event.Attendees.Payment.Refund')) {
            return (id: string) => {
                console.log('capturePaymentAuthorization');

                return this._registrantService.captureAuthorizationFullAmount(registrant.id, id);
            };
        } else {
            return undefined;
        }
    }

    getCashPrice(): number {
        return this.pricingService.cashTotalDue(this.event, this.registrantDetails);
    }

    reCalculateSalesLedger(payments: JournalEntryListDto[]) {
        console.log('registrant details reCalculateSalesLedger', payments);
        this.registrantDetails = this.pricingService.reCalculateSalesLedger(this.event, this.registrantDetails, payments);
        Object.assign(this.registrant, this.registrantDetails); //update grid list item
        this.cashPriceDue = this.getCashPrice();
        this.refreshProducts = true;
    }

    CreditPaymentEvent(payments: JournalEntryListDto[]){
        // A credit payment needs to change the service fees to paid service fees if the payment matched balance due
        console.log('CreditPaymentEvent', payments);

        this.pricingService.setServiceFeesForPaymentEvent(this.event, this.registrantDetails, payments, JournalEntryType.CreditCardPurchase);

        var _payments = this.pricingService.ProductSaleEditDtosFromLedger(this.registrantDetails.salesLedger);
        this._registrantService.putProductSales(
            this.registrant.id,
            this.pricingService.sanitizeProductSaleEditDtoForPost(_payments)
        )
            .pipe(finalize(() => {
              //  this.saving = false;

            }))
            .subscribe(newSales => {
                // this.notify.info(this.l('SavedSuccessfully'));
                // this.modalSave.emit(newSales);
                // this.active = false;
                // this.modal.hide();
            });
    }
}
