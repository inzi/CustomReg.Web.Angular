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

    /* The following line and the getSettings() have been changed to help with the move to the upgrade. Should be possible to revert back to what they were in the old system once these settings are fully working if needed. */
    settings: EventWalletSettings = new EventWalletSettings();

    constructor(injector: Injector, private _eventService: EventServiceProxy) {
        super(injector);
    }

    ngOnInit() {
        this.getSettings();
    }

    getSettings() {
        this.loading = true;
        this._eventService.getEventWalletSettings(this.event.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(
                result => {
                    console.log('Wallet settings loaded:', result);
                    this.settings = result || new EventWalletSettings();
                },
                error => {
                    console.error('Error loading wallet settings:', error);
                    this.notify.error('Failed to load wallet settings');
                }
            );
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
