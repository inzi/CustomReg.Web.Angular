import { Component, OnInit, ViewChild, Injector, Output, EventEmitter, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { AppComponentBase } from '@shared/common/app-component-base';
import { JournalEntryEditDto, JournalEntryListDto, JournalEntryType, AddressDto } from '@shared/service-proxies/service-proxies';
import { CreditCardModalComponent } from '@app/shared/common/credit-card-modal/credit-card-modal.component';

// import { DateTime } from 'luxon';
import { DateTime } from 'luxon';

@Component({
  selector: 'app-add-or-edit-payment-modal',
  templateUrl: './add-or-edit-payment-modal.component.html',
  styleUrls: ['./add-or-edit-payment-modal.component.css']
})
export class AddOrEditPaymentModalComponent extends AppComponentBase {

  @Input() name = '';
  @Input() address = new AddressDto();

  @ViewChild('paymentModal') modal: ModalDirective;
  @ViewChild('creditCardModal') creditCardModal: CreditCardModalComponent;

  active = false;
  saving = false;

  addingCreditCard = false;

  id: string = null;
  payment: JournalEntryEditDto = null;

  @Output() onAdd = new EventEmitter<{ token?: string, payment: JournalEntryEditDto }>();
  @Output() onEdit = new EventEmitter<{ id: string, payment: JournalEntryEditDto }>();

  constructor(
    private injector: Injector,
  ) {
    super(injector);
  }

  add(type: number, amount: number = 0): void {
    this.addingCreditCard = type === JournalEntryType.CreditCardPurchase;

    this.id = null;
    this.payment = new JournalEntryEditDto({
      type: type,
      description: '',
      amount: amount,
      currencyCode: this.event.settings.currencyCode,
      transactionDate: undefined,
      serviceFees: 0,
      taxationFees: 0
    });

    this.active = true;
    this.modal.show();
  }

  edit(payment: JournalEntryListDto): void {
    this.id = payment.id;
    this.payment = JournalEntryEditDto.fromJS(payment);
    // (<any>this.payment).transactionDate = this.payment.transactionDate && this.payment.transactionDate;
    (<any>this.payment).transactionDate = this.payment.transactionDate && this.payment.transactionDate;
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
      currencyCode: this.payment.currencyCode,
      transactionDate: this.payment.transactionDate ? this.payment.transactionDate : undefined,
      serviceFees: this.payment.serviceFees || 0,
      taxationFees: this.payment.taxationFees || 0,
    });

    if (this.id) {
      this.onEdit.emit({ id: this.id, payment: dto });
    } else {
      this.onAdd.emit({ payment: dto });
    }

    //need to call close manually after action is taken on onEdit or onAdd
  }

  showCreditCardModal() {
    this.creditCardModal.show(this.payment.amount, this.event.settings.currencyCode, this.name, this.l('AddPayment'), '', this.event.name,
      this.address.line1, this.address.line2, this.address.city, this.address.administrativeDivision, this.address.postalCode, this.address.country);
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
