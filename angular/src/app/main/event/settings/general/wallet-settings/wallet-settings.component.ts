import { Component, OnInit, Injector } from '@angular/core';
import { EventServiceProxy, EventWalletSettings } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
    selector: 'app-wallet-settings',
    templateUrl: './wallet-settings.component.html',
    styleUrls: ['./wallet-settings.component.css'],
})
export class WalletSettingsComponent extends AppComponentBase implements OnInit {

    loading = false;

    settings: EventWalletSettings;

    constructor(injector: Injector, private _eventService: EventServiceProxy) {
        super(injector);
    }

    ngOnInit() {
        this.getSettings();
    }

    getSettings() {
        this.loading = true;
        this._eventService
            .getEventWalletSettings(this.event.id)
            .pipe(finalize(() => (this.loading = false)))
            .subscribe((result) => (this.settings = result));
    }

    saveSettings() {
        this._eventService
            .updateEventWalletSettings(this.event.id, this.settings)
            .pipe(finalize(() => (this.loading = false)))
            .subscribe((result) => {
                this.notify.success(this.l('SuccessfullySaved'));
            });
    }

}
