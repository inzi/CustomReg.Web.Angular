import { Component, TemplateRef, Injector, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { RegistrantServiceProxy, JournalEntryListDto, JournalEntryEditDto, JournalEntryType, AddressDto, RegistrantDto, EnumProductType } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { BsModalService } from 'ngx-bootstrap/modal';
import { BsModalRef } from 'ngx-bootstrap/modal';

import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { AddOrEditPaymentModalComponent } from '@app/main/event/attendees/manage-payments/add-or-edit-payment-modal/add-or-edit-payment-modal.component';
import { Observable } from 'rxjs';
import { CurrencyPipe } from '@angular/common';

@Component({
    selector: 'app-manage-payments',
    templateUrl: './manage-payments.component.html',
    styleUrls: ['./manage-payments.component.less'],
})
export class ManagePaymentsComponent extends AppComponentBase implements OnInit {
    @Input() registrant: RegistrantDto;

    @Input() payments: JournalEntryListDto[];
    @Output() paymentsChange = new EventEmitter<JournalEntryListDto[]>();
    @Output() paymentsUpdated = new EventEmitter<JournalEntryListDto[]>();

    @Input() defaultPaymentAmount = 0;
    @Input() name = '';
    @Input() address = new AddressDto();

    //Implement these actions in your component to enable them
    @Input() onAdd: (payment: JournalEntryEditDto, token?: string) => Observable<JournalEntryListDto>;
    @Input() onEdit: (id: string, payment: JournalEntryEditDto) => Observable<void>;
    @Input() onDelete: (id: string) => Observable<JournalEntryListDto>;
    @Input() onVoid: (id: string) => Observable<JournalEntryListDto>;
    @Input() onRefund: (id: string) => Observable<JournalEntryListDto>;
    @Input() onRefundPartial: (id: string, amount: number) => Observable<JournalEntryListDto>;
    @Input() onCaptureAuthorization: (id: string) => Observable<JournalEntryListDto>;

    // @Input() registrantDetails = new RegistrantDto();

    @ViewChild('addOrEditPaymentModal', { static: false }) addOrEditPaymentModal: AddOrEditPaymentModalComponent;
    partialRefundModalRef: BsModalRef;
    refundThisPartialPayment: JournalEntryListDto;
    refundThisPartialAmount = 0;
    journalEntryTypes = JournalEntryType;

    saving = false;

    private refundAmount = 0;

    get totalPaid() {
        return this.payments && _.sumBy(this.payments, (p) => p.amount);
    }

    getPaymentTypeName(paymentType: JournalEntryType) {
        switch (paymentType) {
            case JournalEntryType.CreditCardPurchase:
                return this.l('JournalEntryTypeCreditCardPurchase');
            case JournalEntryType.CreditCardVoid:
                return this.l('JournalEntryTypeCreditCardVoid');
            case JournalEntryType.CreditCardRefund:
                return this.l('JournalEntryTypeCreditCardRefund');
            case JournalEntryType.CreditCardAuthorize:
                return this.l('JournalEntryTypeCreditCardAuthorize');
            case JournalEntryType.CreditCardCapture:
                return this.l('JournalEntryTypeCreditCardCapture');
            case JournalEntryType.Cash:
                return this.l('JournalEntryTypeCash');
            case JournalEntryType.Check:
                return this.l('JournalEntryTypeCheck');
            case JournalEntryType.PurchaseOrder:
                return this.l('JournalEntryTypePurchaseOrder');
            case JournalEntryType.Other:
                return this.l('JournalEntryTypeOther');
            case JournalEntryType.GroupPaymentAllocation:
                return this.l('JournalEntryTypeGroupPaymentAllocation');
            default:
                return this.l('JournalEntryTypeUnknown');
        }
    }

    ngOnInit() {
        this.sort();
        if (this.defaultPaymentAmount < 0) {
            this.defaultPaymentAmount = 0;
            this.refundAmount = -this.defaultPaymentAmount;
        }
    }

    sort() {
        this.payments.sort((a, b) => (a.creationTime.toMillis() - b.creationTime.toMillis()));
    }

    addPaymentToCollection(payment: JournalEntryListDto) {
        this.payments.push(payment);
        this.sort();
        this.paymentsChange.emit(this.payments);
    }

    removePaymentFromCollection(payment: JournalEntryListDto) {
        _.pull(this.payments, payment);
        this.sort();
        this.paymentsChange.emit(this.payments);
    }

    editPaymentInCollection(id: string, payment: JournalEntryEditDto) {
        let matchedPayment = this.payments.find((x) => x.id === id);
        Object.assign(matchedPayment, payment);
        this.paymentsChange.emit(this.payments);
    }

    constructor(injector: Injector, private _registrantService: RegistrantServiceProxy, private modalService: BsModalService, private currencyPipe: CurrencyPipe) {
        super(injector);
    }

    addPayment(type: number) {
        if (this.registrant) {
            // Have concerns here with partial payment and service fees
            var _totalAmount = this.registrant.salesLedger.balanceDue;
            var _totalTaxes = this.registrant.salesLedger.taxationFeesDue;
            var _serviceFeesDue = this.registrant.salesLedger.serviceFeesDue;
            if (!this.pricingService.TypesRequiringServiceFees.includes(type)) {
                _totalAmount = this.pricingService.cashTotalDue(this.event, this.registrant);
                _totalTaxes = this.pricingService.calcTaxationFeesForPayment(JournalEntryType.Cash, this.event, this.registrant, _totalAmount);
                _serviceFeesDue = 0;
            }
            let _subTotal = _totalAmount - _serviceFeesDue - _totalTaxes;
            this.addOrEditPaymentModal.add(type, parseFloat(_totalAmount.toFixed(2)), _subTotal, _serviceFeesDue, _totalTaxes);
        } else {
            this.addOrEditPaymentModal.add(type, parseFloat(this.defaultPaymentAmount.toFixed(2)), 0, 0, 0);
        }
    }

    addPaymentSubmit(value: { token?: string; payment: JournalEntryEditDto }) {
        this.saving = true;

        this.onAdd(value.payment, value.token)
            .pipe(
                finalize(() => {
                    this.saving = false;
                    console.log('addPaymentSubmit');
                    this.paymentsUpdated.emit(this.payments);
                })
            )
            .subscribe((result) => {
                this.addPaymentToCollection(result);
                this.addOrEditPaymentModal.close();
                this.notify.success(value.token ? this.l('ChargedSuccessfully') : this.l('SavedSuccessfully'));
            });
    }

    editPayment(payment: JournalEntryListDto) {
        this.addOrEditPaymentModal.edit(payment);
    }
    editPaymentSubmit(value: { id: string; payment: JournalEntryEditDto }) {
        console.log('editPaymentSubmit', value);

        this.saving = true;
        this.onEdit(value.id, value.payment)
            .pipe(
                finalize(() => {
                    this.saving = false;
                    this.paymentsUpdated.emit(this.payments);
                })
            )
            .subscribe((result) => {
                this.editPaymentInCollection(value.id, value.payment);
                this.addOrEditPaymentModal.close();
                this.notify.success(this.l('SavedSuccessfully'));
            });
    }

    deletePayment(payment: JournalEntryListDto) {
        console.log('deletePayment', payment);
        this.message.confirm('Delete Payment', this.l('AreYouSure'), (isConfirmed) => {
            if (isConfirmed) {
                this.saving = true;
                this.onDelete(payment.id)
                    .pipe(
                        finalize(() => {
                            this.saving = false;
                            this.paymentsUpdated.emit(this.payments);
                        })
                    )
                    .subscribe(() => {
                        this.removePaymentFromCollection(payment);
                        this.notify.success(this.l('DeletedSuccessfully'));
                    });
            }
        });
    }

    void(payment: JournalEntryListDto) {
        console.log('void', payment);

        this.message.confirm(this.currencyPipe.transform(payment.grossAmount, this.event.settings.currencyCode) + ' will be be voided.', this.l('AreYouSure'), (isConfirmed) => {
            if (isConfirmed) {
                this.saving = true;
                this.onVoid(payment.id)
                    .pipe(
                        finalize(() => {
                            this.saving = false;
                            this.paymentsUpdated.emit(this.payments);
                        })
                    )
                    .subscribe((newEntry) => {
                        this.addPaymentToCollection(newEntry);
                        this.notify.success(this.l('VoidedSuccessfully'));
                    });
            }
        });
    }
    refundFull(payment: JournalEntryListDto) {
        console.log('refundFull', payment);
        this.message.confirm(this.currencyPipe.transform(payment.grossAmount, this.event.settings.currencyCode) + ' will be refunded to the card.', this.l('AreYouSure'), (isConfirmed) => {
            if (isConfirmed) {
                this.saving = true;
                this.onRefund(payment.id)
                    .pipe(
                        finalize(() => {
                            this.saving = false;
                            this.paymentsUpdated.emit(this.payments);
                        })
                    )
                    .subscribe((newEntry) => {
                        this.addPaymentToCollection(newEntry);
                        this.notify.success(this.l('RefundedSuccessfully'));
                    });
            }
        });
    }

    refundPartial(payment: JournalEntryListDto, template: TemplateRef<any>) {
        console.log('refundPartial', payment);

        this.refundThisPartialPayment = payment;
        this.refundThisPartialAmount = this.refundAmount;
        this.partialRefundModalRef = this.modalService.show(template);
    }

    refundPartialSubmit() {
        this.message.confirm(this.currencyPipe.transform(this.refundThisPartialAmount, this.event.settings.currencyCode) + ' will be refunded to the card.', this.l('AreYouSure'), (isConfirmed) => {
            if (isConfirmed) {
                this.saving = true;
                this.partialRefundModalRef.hide();
                this.onRefundPartial(this.refundThisPartialPayment.id, this.refundThisPartialAmount)
                    .pipe(finalize(() => (this.saving = false)))
                    .subscribe((newEntry) => {
                        this.addPaymentToCollection(newEntry);
                        this.notify.success(this.l('RefundedSuccessfully'));
                    });
            }
        });
    }

    captureAuthorization(payment: JournalEntryListDto) {
        console.log('captureAuthorization', payment);

        this.message.confirm('Capture Authorization', this.l('AreYouSure'), (isConfirmed) => {
            if (isConfirmed) {
                this.saving = true;
                this.onCaptureAuthorization(payment.id)
                    .pipe(finalize(() => (this.saving = false)))
                    .subscribe((newEntry) => {
                        this.addPaymentToCollection(newEntry);
                        this.notify.success(this.l('ChargedSuccessfully'));
                    });
            }
        });
    }
}
