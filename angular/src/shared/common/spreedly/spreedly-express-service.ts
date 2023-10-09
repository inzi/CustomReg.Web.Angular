import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Subject } from 'rxjs';
import { AppConsts } from '@shared/AppConsts';
import { distinctUntilChanged, filter } from 'rxjs/operators';

// It's extremely important to manage SpreedlyExpress initialization well.  There should only be one instance ever at a time.
//  This service is to help manage that.
//    I ran into problems with multiple Angular components using Spreedly callbacks.

// Inject this at the root level to make it a Singleton

//todo in ang 6
// @Injectable({
//   providedIn: 'root',
// })
@Injectable()
export class SpreedlyExpressService {

    //private
    private loaded = false;
    private initialized = new BehaviorSubject(false);

    private modalSave = new Subject<string>(); //emits the spreedly token
    private modalClose = new Subject<void>();

    //public
    modalSave$ = this.modalSave.pipe(distinctUntilChanged());
    modalClose$ = this.modalClose.asObservable();


    constructor() {
    }

    showModal(options: any, paymentMethodParams: any) {
        if (this.initialized.value) {
            SpreedlyExpress.setDisplayOptions(options);
            SpreedlyExpress.setPaymentMethodParams(paymentMethodParams);
        } else {
            this.init(options, paymentMethodParams);
        }

        SpreedlyExpress.openView();
    }

    preload() {
        if (!this.loaded) {
            let spreedlyScriptTag = document.createElement('script');
            spreedlyScriptTag.type = 'text/javascript';
            spreedlyScriptTag.src = 'https://core.spreedly.com/iframe/express-3.min.js';
            spreedlyScriptTag.async = true;
            spreedlyScriptTag.onload = () => {
                this.loaded = true;
                this.init({}, {});
            };
            document.getElementsByTagName('head')[0].appendChild(spreedlyScriptTag);
        }
    }

    private init(options: any, paymentMethodParams: any) {
        let service = this;

        SpreedlyExpress.onInit(function () {
            service.initialized.next(true);
        });
        SpreedlyExpress.onViewClose(function() { //This callback is invoked when either the user manually closes the view or unload() is called.
            service.modalClose.next();
        });
        SpreedlyExpress.onPaymentMethod(function (token: string, formData) { //https://docs.spreedly.com/reference/express/v2/#onpaymentmethod
            service.modalSave.next(token);
            service.unload();  //we unload here so that the modal will open again.  The default behavior is to not open the modal again.
        });

        SpreedlyExpress.init(AppConsts.spreedly_environment_key, options, paymentMethodParams);
}

    private unload() {
        if (this.initialized.value) {
            SpreedlyExpress.unload();            // "Note: Once a payment method token has been returned, the Express modal will no longer open. In order to open the modal, you must call unload and then init."
            this.initialized.next(false);
        }
    }

}
