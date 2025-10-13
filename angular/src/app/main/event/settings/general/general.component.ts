import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { EventServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize } from 'rxjs/operators';
import { ResetAbandonmentModalComponent } from './reset-abandonment-modal.component';


@Component({
    selector: 'general-settings',
    templateUrl: './general.component.html',
    styleUrls: ['./general.component.css'],
    animations: [appModuleAnimation()]
})
export class GeneralSettingsComponent extends AppComponentBase implements OnInit {

    private isInitialized = false;

    constructor(
        injector: Injector,
        private _eventService: EventServiceProxy
    ) {
        super(injector);
    }

    toggleMultiReg() {
        this.event.settings.multiRegEnabled = !this.event.settings.multiRegEnabled;
        if (this.event.settings.multiRegEnabled && this.event.settings.multiRegLimit < 5) {
            this.event.settings.multiRegLimit = 5;
        }
        this.saveSettings();
    }

    saveMultiReg(): void {
        this.event.settings.multiRegPackageDiscountFor2 = this.multiRegDiscounts[0].discountPercent;
        this.event.settings.multiRegPackageDiscountFor3 = this.multiRegDiscounts[1].discountPercent;
        this.event.settings.multiRegPackageDiscountFor4 = this.multiRegDiscounts[2].discountPercent;
        this.event.settings.multiRegPackageDiscountFor5 = this.multiRegDiscounts[3].discountPercent;
        this.event.settings.multiRegPackageDiscountFor6 = this.multiRegDiscounts[4].discountPercent;
        this.event.settings.multiRegPackageDiscountFor7 = this.multiRegDiscounts[5].discountPercent;
        this.event.settings.multiRegPackageDiscountFor8 = this.multiRegDiscounts[6].discountPercent;
        this.event.settings.multiRegPackageDiscountFor9 = this.multiRegDiscounts[7].discountPercent;
        this.event.settings.multiRegPackageDiscountFor10 = this.multiRegDiscounts[8].discountPercent;

        this.saveSettings();
    }

    multiRegDiscounts: { quantity: number, discountPercent: number }[];

    ngOnInit() {
        this.multiRegDiscounts = [
            { quantity: 2, discountPercent: this.event.settings.multiRegPackageDiscountFor2 },
            { quantity: 3, discountPercent: this.event.settings.multiRegPackageDiscountFor3 },
            { quantity: 4, discountPercent: this.event.settings.multiRegPackageDiscountFor4 },
            { quantity: 5, discountPercent: this.event.settings.multiRegPackageDiscountFor5 },
            { quantity: 6, discountPercent: this.event.settings.multiRegPackageDiscountFor6 },
            { quantity: 7, discountPercent: this.event.settings.multiRegPackageDiscountFor7 },
            { quantity: 8, discountPercent: this.event.settings.multiRegPackageDiscountFor8 },
            { quantity: 9, discountPercent: this.event.settings.multiRegPackageDiscountFor9 },
            { quantity: 10, discountPercent: this.event.settings.multiRegPackageDiscountFor10 }
        ];
        
        // Mark as initialized after a short delay to avoid auto-save on load
        setTimeout(() => {
            this.isInitialized = true;
        }, 100);
    }

    saving = false;

    saveSettings() {
        this.saving = true;
        this._eventService.updateAllSettings(this.event.id, this.event.settings)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.success(this.l("SuccessfullySaved"));
                this.eventDataService.refresh();
            },
                () => {
                    this.message.error(this.l("ErrorSaving"));
                });
    }


    //one off setting

    setPowerBIWorkspaceId() {
        this.saving = true;
        this._eventService.setPowerBIWorkspaceId(this.event.id, this.event.settings.powerBIWorkspaceId)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.success(this.l("SuccessfullySaved"));
                this.eventDataService.refresh();
            },
                () => {
                    this.message.error(this.l("ErrorSaving"));
                });
    }

    saveEventBasicInfo() {
        // Don't save if component hasn't finished initializing
        if (!this.isInitialized) {
            return;
        }
        
        this.saving = true;
        const updateInput = {
            id: this.event.id,
            name: this.event.name,
            startDay: this.event.startDay,
            endDay: this.event.endDay,
            timeZoneId: this.event.timeZoneId,
            eventSeriesTag: this.event.eventSeriesTag,
            lrSalesEventID: this.event.lrSalesEventID,
            lrForEventId: this.event.lrForEventId
        } as any;
        
        this._eventService
            .updateEvent(updateInput)
            .pipe(finalize(() => (this.saving = false)))
            .subscribe(
                () => {
                    this.notify.success(this.l('SuccessfullySaved'));
                    this.eventDataService.refresh();
                },
                () => {
                    this.message.error(this.l('ErrorSaving'));
                }
            );
    }

    @ViewChild('resetAbandonmentModal', { static: false }) resetAbandonmentModal: ResetAbandonmentModalComponent;

    openResetAbandonmentModal() {
        this.resetAbandonmentModal.show();
    }

}
