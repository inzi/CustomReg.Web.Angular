import { Component, Input, OnChanges, OnDestroy, Injector, ViewChild, ElementRef, Output, EventEmitter, OnInit } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { RegistrantServiceProxy, RegistrantListDto, RegistrantEditDto, RegistrantDto, JournalEntryEditDto, JournalEntryListDto, RegistrantStatus, PaymentStatus } from '@shared/service-proxies/service-proxies';

import * as _ from 'lodash';
import { EditRegistrantModalComponent } from '@app/shared/common/edit-registrant-modal/edit-registrant-modal.component';
import { finalize, tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { fadeInOutAnimation } from '@shared/animations/componentTransition';
import { EntityTypeHistoryModalComponent } from '@app/shared/common/entityHistory/entity-type-history-modal.component';

const uuidv4 = require('uuid/v4');


@Component({
    selector: 'registrant-details',
    templateUrl: './registrant-details.component.html',
    styleUrls: ['./registrant-details.component.less'],
    animations: [fadeInOutAnimation()]
})
export class RegistrantDetailsComponent extends AppComponentBase implements OnInit, OnChanges {

    loading = false;

    @Input() registrant: RegistrantListDto;

    @Output() onModified: EventEmitter<RegistrantListDto> = new EventEmitter<RegistrantListDto>();
    @Output() onDeleted: EventEmitter<RegistrantListDto> = new EventEmitter<RegistrantListDto>();

    registrantDetails: RegistrantDto;

    @ViewChild('editRegistrantModal', { static: false }) editRegistrantModal: EditRegistrantModalComponent;

    fileUploadsCollapsed = true;

    @ViewChild('entityTypeHistoryModal', { static: true }) entityTypeHistoryModal: EntityTypeHistoryModalComponent;
    _entityTypeFullName = 'CustomReg.RegistrationEvents.Registrants.Registrant';
    entityHistoryEnabled = false;

    editingPromoCode = false;

    ngOnInit() {
        this.setIsEntityHistoryEnabled();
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
                Object.assign(this.registrant, this.registrantDetails); //update grid list item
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
                this.l('SendRegistrantConfirmationEmailWarningMessage', this.registrantDetails.emailAddress),this.l('AreYouSure'),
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
                this.l('SendRegistrantConfirmationEmailWarningMessage', email),this.l('AreYouSure'),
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
    }

    applyPromoCode(code: string) {
        this.message.confirm(
            'This will add the promo code to their record and apply discounts as neccessary',this.l('AreYouSure'),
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
                return this._registrantService.addPayment(registrant.id, token, payment);
            };
        } else {
            return undefined;
        }
    }

    editPayment(registrant: RegistrantListDto): (id: string, payment: JournalEntryEditDto) => Observable<void> {
        if (this.isGranted('Pages.Tenant.Event.Attendees.Payment.Refund')) {
            return (id: string, payment: JournalEntryEditDto) => {
                return this._registrantService.updatePayment(registrant.id, id, payment);
            };
        } else {
            return undefined;
        }
    }

    deletePayment(registrant: RegistrantListDto): (id: string) => Observable<void> {
        if (this.isGranted('Pages.Tenant.Event.Attendees.Payment.Refund')) {
            return (id: string) => {
                return this._registrantService.deletePayment(registrant.id, id);
            };
        } else {
            return undefined;
        }
    }

    voidPayment(registrant: RegistrantListDto): (id: string) => Observable<JournalEntryListDto> {
        if (this.isGranted('Pages.Tenant.Event.Attendees.Payment.Refund')) {
            return (id: string) => {
                return this._registrantService.voidPayment(registrant.id, id);
            };
        } else {
            return undefined;
        }
    }

    refundPayment(registrant: RegistrantListDto): (id: string) => Observable<JournalEntryListDto> {
        if (this.isGranted('Pages.Tenant.Event.Attendees.Payment.Refund')) {
            return (id: string) => {
                return this._registrantService.refundFullPayment(registrant.id, id);
            };
        } else {
            return undefined;
        }
    }

    refundPartialPayment(registrant: RegistrantListDto): (id: string, amount: number) => Observable<JournalEntryListDto> {
        if (this.isGranted('Pages.Tenant.Event.Attendees.Payment.Refund')) {
            return (id: string, amount: number) => {
                return this._registrantService.refundPartialPayment(registrant.id, id, amount);
            };
        } else {
            return undefined;
        }
    }

    capturePaymentAuthorization(registrant: RegistrantListDto): (id: string) => Observable<JournalEntryListDto> {
        if (this.isGranted('Pages.Tenant.Event.Attendees.Payment.Refund')) {
            return (id: string) => {
                return this._registrantService.captureAuthorizationFullAmount(registrant.id, id);
            };
        } else {
            return undefined;
        }
    }


    reCalculateSalesLedger(payments: JournalEntryListDto[]) {
        let totalPaid = _.sumBy(payments, p => p.amount);
        this.registrantDetails.salesLedger.totalPaid = totalPaid;
        this.registrantDetails.salesLedger.balanceDue = this.registrantDetails.salesLedger.productSalesTotalPrice - totalPaid;
        this.registrantDetails.paymentStatus = this.getPaymentStatus(this.registrantDetails.salesLedger.balanceDue);
        Object.assign(this.registrant, this.registrantDetails); //update grid list item
    }
}
