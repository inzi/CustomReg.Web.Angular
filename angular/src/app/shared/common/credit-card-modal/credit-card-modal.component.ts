import { Component, Output, EventEmitter, OnChanges, OnDestroy, Input, OnInit, ViewChild, Injector } from '@angular/core';
import { SpreedlyExpressService } from '@shared/common/spreedly/spreedly-express-service';
import { CurrencyPipe } from '@angular/common';
import { ReplaySubject } from 'rxjs';
import { Subscription } from 'rxjs';
import { first } from 'rxjs/operators';
import { AppConsts } from '@shared/AppConsts';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { AppComponentBase } from '@shared/common/app-component-base';
import { AppBsModalModule } from '@shared/common/appBsModal/app-bs-modal.module';

@Component({
    selector: 'creditCardModal',
    templateUrl: './credit-card-modal.component.html',
})
export class CreditCardModalComponent extends AppComponentBase implements OnInit, OnDestroy {

    isVisible = false;
    @Output() modalSave = new EventEmitter<string>();
    @Output() modalClose = new EventEmitter();


    @ViewChild('billingAddressModal') billingAddressModal: ModalDirective;

    creditCardModalOptions: {
        'name_label': string,
        'full_name': string,
        'amount': string,
        'company_name': string,
        'sidebar_top_description': string,
        'sidebar_bottom_description': string
    };

    paymentMethodParamsForm = new FormGroup({
        address1: new FormControl(''),
        address2: new FormControl(''),
        city: new FormControl(''),
        state: new FormControl(''),
        zip: new FormControl(''),
        country: new FormControl(''),
    });


    private spreedlySaveSubscription: Subscription; //this is so that we subscribe to the correct modalSave Event.  (It's possible to have multiple of these components all listening to the global Spreedly event)
    private spreedlyCloseSubscription: Subscription; //this is so that we subscribe to the correct modalSave Event.  (It's possible to have multiple of these components all listening to the global Spreedly event)

    show(paymentAmount: number, currencyCode: string, fullName: string = '', heading1: string = '', heading2: string = '', description: string = '',
        address1: string = '', address2: string = '', city: string = '', state: string = '', zip: string = '', country: string = ''): void {
        this.isVisible = true;

        this.creditCardModalOptions = {
            'name_label': 'Name (as it appears on your card)',
            'full_name': fullName,
            'amount': this._currencyPipe.transform(paymentAmount, currencyCode),
            'company_name': heading1,
            'sidebar_top_description': heading2,
            'sidebar_bottom_description': description
        };

        if(this.paymentMethodParamsForm.pristine) {
            this.paymentMethodParamsForm.setValue({
                address1: address1 || '',
                address2: address2 || '',
                city: city || '',
                state: state || '',
                zip: zip || '',
                country: country || '',
            });
        }

        this.billingAddressModal.show();
    }

    closeBillingAddressModal(): void {
        this.billingAddressModal.hide();
        this.isVisible = false;
    }

    showCreditCardModal() {
        this.billingAddressModal.hide();

        this.spreedly.showModal(this.creditCardModalOptions, this.paymentMethodParamsForm.getRawValue());

        //subscribe to the next spreedly modal save
        if (this.spreedlySaveSubscription) {
            this.spreedlySaveSubscription.unsubscribe();
        }
        this.spreedlySaveSubscription = this.spreedly.modalSave$
            .pipe(first())
            .subscribe((token) => {
                this.modalSave.emit(token);
            });
    }

    constructor(
        private spreedly: SpreedlyExpressService, //need to inject for it to get instantiated
        private _currencyPipe: CurrencyPipe,
        injector: Injector) {
        super(injector);
        this.spreedlyCloseSubscription = this.spreedly.modalClose$
            .subscribe(() => {
                this.billingAddressModal.hide();
                this.isVisible = false;
                this.modalClose.emit();
            });
    }


    ngOnInit() {
        this.spreedly.preload();
    }

    ngOnDestroy() {
        if (this.spreedlySaveSubscription) {
            this.spreedlySaveSubscription.unsubscribe();
        }
        if (this.spreedlyCloseSubscription) {
            this.spreedlyCloseSubscription.unsubscribe();
        }
    }
}
