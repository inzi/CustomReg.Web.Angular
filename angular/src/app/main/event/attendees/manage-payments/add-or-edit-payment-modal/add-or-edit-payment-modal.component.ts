import { Component, OnInit, ViewChild, Injector, Output, EventEmitter, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { AppComponentBase } from '@shared/common/app-component-base';
import { JournalEntryEditDto, JournalEntryListDto, JournalEntryType, AddressDto, RegistrantDto, EventDto, EnumProductType } from '@shared/service-proxies/service-proxies';
import { CreditCardModalComponent } from '@app/shared/common/credit-card-modal/credit-card-modal.component';
import { PricingService } from '@shared/common/pricing/pricing.service';

import * as moment from 'moment';
import { DateTime } from 'luxon';

@Component({
    selector: 'app-add-or-edit-payment-modal',
    templateUrl: './add-or-edit-payment-modal.component.html',
    styleUrls: ['./add-or-edit-payment-modal.component.css'],
    // ,providers: [PricingService]
})
export class AddOrEditPaymentModalComponent extends AppComponentBase {
    @Input() name = '';
    @Input() address = new AddressDto();
    @Input() registrant: RegistrantDto;

    @ViewChild('paymentModal', { static: false }) modal: ModalDirective;
    @ViewChild('creditCardModal', { static: false }) creditCardModal: CreditCardModalComponent;

    active = false;
    saving = false;
    taxesandfees = 0;
    taxationFees = 0;
    serviceFees = 0;
    addingCreditCard = false;
    type = 0;

    id: string = null;
    payment: JournalEntryEditDto = null;

    @Output() onAdd = new EventEmitter<{ token?: string; payment: JournalEntryEditDto }>();
    @Output() onEdit = new EventEmitter<{ id: string; payment: JournalEntryEditDto }>();

    constructor(private injector: Injector) {
        super(injector);
    }

    calcTaxationFees(_event: EventDto, _registrant: RegistrantDto, type: JournalEntryType, amount: number) {
        var _taxationFees = this.pricingService.taxationFeesTotal(_event.settings, this.pricingService.ProductSaleEditDtosFromLedger(this.registrant.salesLedger), type);
        this.taxationFees = _taxationFees;
    }
    calcServiceFees(_event: EventDto, _registrant: RegistrantDto, type: JournalEntryType, amount: number) {
        var _serviceFees = this.pricingService.serviceFeesTotal(_event.settings, this.pricingService.ProductSaleEditDtosFromLedger(this.registrant.salesLedger), type);
        this.serviceFees = _serviceFees;
    }
    calcTaxesAndFees(_event: EventDto, _registrant: RegistrantDto, type: JournalEntryType, amount: number) {
        this.calcServiceFees(_event, _registrant, type, amount);
        this.calcTaxationFees(_event, _registrant, type, amount);
        console.log(
            'product sales for registrant (calcTaxesAndFees)',
            this.registrant.salesLedger.productSales.filter((p) => !p.isDeleted)
        );
    }
    amountChanged(event) {
        var _amount = event.target.value;
        this.calcTaxesAndFees(this.event, this.registrant, this.type, _amount);
    }

    formatAmount(event: any) {
        // Ensure that the value is always rounded to two decimal places
        this.payment.amount = parseFloat(this.payment.amount.toFixed(2));
    }

    add(_type: number, amount: number = 0, subtotal: number = 0, _serviceFees: number = 0, _taxationFees: number = 0): void {
        this.type = _type;
        this.addingCreditCard = this.type === JournalEntryType.CreditCardPurchase;
        this.id = null;
        this.payment = new JournalEntryEditDto({
            type: this.type,
            description: '',
            amount: amount,
            serviceFees: _serviceFees,
            taxationFees: _taxationFees,
            currencyCode: this.event.settings.currencyCode,
            transactionDate: undefined,
        });

        if (this.registrant) {
            this.calcTaxesAndFees(this.event, this.registrant, this.type, amount);
        }
        this.active = true;
        this.modal.show();
    }

    get serviceFeesDue() {
        if (this.registrant) {
            return +this.registrant.salesLedger.serviceFeesDue.toFixed(2);
        }

        return 0;
    }

    get taxationFeesDue() {
        if (this.registrant) {
            if (this.typeSupportsServiceFees) {
                return +this.registrant.salesLedger.taxationFeesDue.toFixed(2);
            } else {
                return this.pricingService.cashTaxationFeesDue(this.event, this.registrant);
            }
        }

        return 0;
    }

    get subTotal() {
        if (this.registrant) {
            return +(this.registrant.salesLedger.balanceDue - this.registrant.salesLedger.serviceFeesDue - this.registrant.salesLedger.taxationFeesDue).toFixed(2);
        }

        return this.payment.amount.toFixed(2);
    }

    get balanceDue() {
        if (this.registrant) {
            if (this.typeSupportsServiceFees) {
                return +this.registrant.salesLedger.balanceDue.toFixed(2);
            } else {
                let serviceFeeTaxesTotal = this.pricingService.serviceFeeTaxesTotal(this.event, this.registrant);
                return +(this.registrant.salesLedger.balanceDue - this.registrant.salesLedger.serviceFeesDue - serviceFeeTaxesTotal).toFixed(2);
            }
        }

        return this.payment.amount.toFixed(2);
    }

    get cashBalanceDue() {
        if (this.registrant) {
            return +this.registrant.salesLedger.balanceDue.toFixed(2);
        }

        return this.payment.amount.toFixed(2);
    }

    get typeSupportsServiceFees() {
        return this.event.settings.enableServiceFee && this.pricingService.TypesRequiringServiceFees.includes(this.type);
    }

    get showTaxesAndFees() {
        return this.event.settings.enableServiceFee && this.event.settings.enableTaxationFee;
    }

    edit(payment: JournalEntryListDto): void {
        this.id = payment.id;
        this.payment = JournalEntryEditDto.fromJS(payment);
        (<any>this.payment).transactionDate = this.payment.transactionDate && this.payment.transactionDate.toJSDate();
        this.active = true;
        this.modal.show();
    }

    close(): void {
        this.saving = false;
        this.active = false;
        this.modal.hide();
    }

    save(): void {
        this.saving = true;

        let dto = new JournalEntryEditDto({
            type: this.payment.type,
            description: this.payment.description,
            amount: this.payment.amount,
            serviceFees: this.payment.serviceFees,
            taxationFees: this.payment.taxationFees,
            currencyCode: this.payment.currencyCode,
            transactionDate: this.payment.transactionDate ? DateTime.fromJSDate(this.payment.transactionDate as any as Date) : undefined,
        });

        if (this.id) {
            this.onEdit.emit({ id: this.id, payment: dto });
        } else {
            this.onAdd.emit({ payment: dto });
        }

        //need to call close manually after action is taken on onEdit or onAdd
    }

    showCreditCardModal() {
        this.creditCardModal.show(
            this.payment.amount,
            this.event.settings.currencyCode,
            this.name,
            this.l('AddPayment'),
            '',
            this.event.name,
            this.address.line1,
            this.address.line2,
            this.address.city,
            this.address.administrativeDivision,
            this.address.postalCode,
            this.address.country
        );
    }

    creditCardPaymentSubmit(token: string) {
        this.saving = true;
        this.onAdd.emit({ token: token, payment: this.payment });
        //need to call close manually after action is taken onAdd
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
}
