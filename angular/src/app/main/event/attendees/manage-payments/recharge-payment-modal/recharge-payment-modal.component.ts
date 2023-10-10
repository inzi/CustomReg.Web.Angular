import { Component, OnInit, ViewChild, Output, EventEmitter, Injector } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { JournalEntryEditDto, JournalEntryListDto, JournalEntryType } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
  selector: 'app-recharge-payment-modal',
  templateUrl: './recharge-payment-modal.component.html',
  styleUrls: ['./recharge-payment-modal.component.css']
})
export class RechargePaymentModalComponent extends AppComponentBase {

  @ViewChild('paymentModal', {static: false}) modal: ModalDirective;

  active = false;
  saving = false;

  payment: JournalEntryEditDto = null;
  token = '';

  @Output() onRecharge = new EventEmitter<{ token: string, payment: JournalEntryEditDto }>();

  constructor(
    private injector: Injector
  ) {
    super(injector);
  }

  recharge(payment: JournalEntryListDto, amount: number = 0): void {
    this.payment = JournalEntryEditDto.fromJS(payment);
    this.payment.type = JournalEntryType.CreditCardPurchase;
    this.payment.amount = amount;
    this.token = payment.paymentMethodToken;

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
    this.onRecharge.emit({ token: this.token, payment: this.payment });
    this.close();
  }

}
