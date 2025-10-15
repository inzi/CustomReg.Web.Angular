import { Component, OnInit, Injector } from '@angular/core';
import { EventServiceProxy, EventPaymentPortalSettings } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
    selector: 'app-payment-portal-settings',
    templateUrl: './payment-portal-settings.component.html',
    styleUrls: ['./payment-portal-settings.component.css'],
})
export class PaymentPortalSettingsComponent extends AppComponentBase implements OnInit {
    loading = false;

    settings: EventPaymentPortalSettings;

    constructor(injector: Injector, private _eventService: EventServiceProxy) {
        super(injector);
    }

    ngOnInit() {
        this.getSettings();
    }

    getSettings() {
        this.loading = true;
        this._eventService
            .getPaymentPortalSettings(this.event.id)
            .pipe(finalize(() => (this.loading = false)))
            .subscribe((result) => (this.settings = result));
    }

    saveSettings() {
        this._eventService
            .updatePaymentPortalSettings(this.event.id, this.settings)
            .pipe(finalize(() => (this.loading = false)))
            .subscribe((result) => {
                this.notify.success(this.l('SuccessfullySaved'));
            });
    }
}
