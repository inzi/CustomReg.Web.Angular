import { Component, OnInit, Injector } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';

import {
    EventServiceProxy,
    PaymentGateway,
    UserListDto
} from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { finalize } from 'rxjs/operators';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { AppConsts } from '@shared/AppConsts';

@Component({
    selector: 'app-payment',
    templateUrl: './payment.component.html',
    styleUrls: ['./payment.component.css'],
    animations: [appModuleAnimation()]
})
export class PaymentComponent extends AppComponentBase implements OnInit {

    saving = false;

    constructor(
        private _eventService: EventServiceProxy,
        private router: Router,
        // private activatedRoute: ActivatedRoute,
        injector: Injector
    ) {
        super(injector);
    }

    billMeApplicationFee = true;
    applicationFee: number;
    applicationFeePercentage: number;

    stripeApplicationFee: number;
    stripeApplicationFeePercentage: number;
    stripeApplicationFeeLabel: string;

    usersWithStripeAccounts: UserListDto[];
    selectedUserWithStripeAccount: UserListDto;

    paymentGateways: PaymentGateway[] = [];
    get selectedPaymentGateway() { return this.paymentGateways.find(x => x.name === this.selectedPaymentGatewayName); }
    selectedPaymentGatewayName = '';
    selectedPaymentGatewayCredentials: string[] = new Array<string>(20).fill('');

    currencyCode = this.event.settings.currencyCode;
    currencyCodes = [
        'AUD',
        'BRL',
        'CAD',
        'CHF',
        'CNY',
        'EUR',
        'GBP',
        'HKD',
        'INR',
        'JPY',
        'KRW',
        'MXN',
        'NOK',
        'NZD',
        'RUB',
        'SGD',
        'USD',
    ];


    ngOnInit() {
        this.getPaymentSettings();
        this.initializeStripeReturnUrlBehavior();
    }

    getPaymentSettings() {
        this.saving = true;
        this._eventService.getPaymentSettings(this.event.id)
            .pipe(finalize(() => this.saving = false))
            .subscribe(result => {
                this.billMeApplicationFee = result.billMeApplicationFee;

                this.applicationFee = result.applicationFee;
                this.applicationFeePercentage = result.applicationFeePercentage;

                this.stripeApplicationFee = result.stripeApplicationFee;
                this.stripeApplicationFeePercentage = result.stripeApplicationFeePercentage;
                this.stripeApplicationFeeLabel = result.stripeApplicationFeeLabel;

                this.usersWithStripeAccounts = result.usersWithStripeAccounts;
                this.selectedUserWithStripeAccount = result.selectedUserWithStripeAccount;

                this.paymentGateways = result.paymentGateways;
                this.selectedPaymentGatewayName = result.selected_PaymentGateway_Name;
                let credentialsAsArray = result.selected_PaymentGateway_Credentials ? result.selected_PaymentGateway_Credentials.split(',') : [];
                for (let i = 0; i < credentialsAsArray.length; i++) {
                    this.selectedPaymentGatewayCredentials[i] = credentialsAsArray[i];
                }
            });
    }


    save() {
        if (this.billMeApplicationFee) {
            this.saveBillMeSettings();
        } else {
            this.saveStripeSettings();
        }
    }

    saveBillMeSettings() {
        this.saving = true;
        this._eventService.setBillMeApplicationFee(this.event.id, this.applicationFee, this.applicationFeePercentage)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.notify.success(this.l('SavedSuccessfully'));
                this.eventDataService.refresh();
                this.getPaymentSettings();
            });
    }

    saveStripeSettings() {
        this.saving = true;
        this._eventService.setStripeApplicationFee(this.event.id, this.applicationFee, this.applicationFeePercentage, this.stripeApplicationFeeLabel)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.notify.success(this.l('SavedSuccessfully'));
                this.eventDataService.refresh();
                this.getPaymentSettings();
            });
    }


    //#region connect with stripe

    clientId = AppConsts.stripe_client_id;
    finalizingStripeConnection = false;
    stripeRedirectUrl = AppConsts.stripe_connected_url;
    stripeStateParam = '';
    get connectWithStripeVerbiage() {
        if (!this.usersWithStripeAccounts || !this.usersWithStripeAccounts.length) {
            return 'Connect with Stripe';
        } else if (this.usersWithStripeAccounts && this.usersWithStripeAccounts.length === 1) {
            return 'Connect with a different Stripe Account';
        } else {
            return 'Connect with a Stripe account not listed here';
        }
    }

    initializeStripeReturnUrlBehavior() {
        this.stripeStateParam = window.location.href; // we are using this later (on the stripe-connected page) after the redirect

        //If we are coming back here from the stripe-connected page
        this.activatedRoute.queryParams.subscribe((params: Params) => {
            let stripeAuthorizationCode = params['stripeAuthorizationCode'];
            if (stripeAuthorizationCode) {
                this.finalizingStripeConnection = true;
                this._eventService.setStripeConnect(this.event.id, stripeAuthorizationCode)
                    .pipe(finalize(() => this.finalizingStripeConnection = false))
                    .subscribe(() => {
                        this.notify.success('Succesfully Connected Stripe Account');
                        //remove query params
                        let url: string = this.router.url.substring(0, this.router.url.indexOf('?'));
                        this.router.navigateByUrl(url);
                        //reload
                        this.getPaymentSettings();
                    });
            }
        });
    }

    useStripeAccount(user: UserListDto) {
        this.saving = true;
        this._eventService.setConnectedStripeAccount(this.event.id, user.id)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.notify.success(this.l('SavedSuccessfully'));
                this.getPaymentSettings();
            });
    }

    //#endregion


    savePaymentGateway(): void {
        this.message.confirm(
            '','',
            isConfirmed => {
                if (isConfirmed) {
                    this.saving = true;
                    let credentialLength = this.selectedPaymentGateway.credentialNames ? this.selectedPaymentGateway.credentialNames.length : 0;
                    let credentials = this.selectedPaymentGatewayCredentials.slice(0, credentialLength);
                    let credentialsAsStr = credentials.join(',');
                    this._eventService.setPaymentGateway(this.event.id, this.selectedPaymentGatewayName, credentialsAsStr)
                        .pipe(finalize(() => this.saving = false))
                        .subscribe(result => {
                            this.eventDataService.refresh();
                            this.notify.success(this.l('SavedSuccessfully'));
                        });
                }
            },
        );
    }


    saveCurrencyCode() {
        this.saving = true;
        this._eventService.setCurrencyCode(this.event.id, this.currencyCode)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.notify.success(this.l("SavedSuccessfully"));
                this.event.settings.currencyCode = this.currencyCode;
            })
    }
}
