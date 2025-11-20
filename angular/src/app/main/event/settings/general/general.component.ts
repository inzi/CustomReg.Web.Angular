import { AfterViewInit, Component, ElementRef, Injector, OnInit, QueryList, ViewChildren, ViewChild } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { EventServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ActivatedRoute, Router } from '@angular/router';

import { finalize } from 'rxjs/operators';
import { ResetAbandonmentModalComponent } from './reset-abandonment-modal.component';

@Component({
    selector: 'general-settings',
    templateUrl: './general.component.html',
    styleUrls: ['./general.component.css'],
    animations: [appModuleAnimation()],
    // ,providers: [Router]
})
export class GeneralSettingsComponent extends AppComponentBase implements OnInit, AfterViewInit {
    @ViewChild('resetAbandonmentModal', { static: false }) resetAbandonmentModal: ResetAbandonmentModalComponent;

    // make the panels collapsable
    ngAfterViewInit() {
        const heads = this.el.nativeElement.querySelectorAll('.kt-portlet__head');
        console.log('ngAfterViewInit    ' + heads.length);
        heads.forEach((head) => {
            head.addEventListener('click', this.toggleBody);
        });
    }
    toggleBody(event: Event) {
        console.log('toggleBody');
        const head = event.currentTarget as HTMLElement;
        const body = head.nextElementSibling as HTMLElement;
        body.classList.toggle('d-none');
        // Remove existing icons
        const head_label = head.querySelector('.kt-portlet__head-label');
        const existingIcon = head_label.querySelector('.collapse-icon');
        if (existingIcon) {
            head_label.removeChild(existingIcon);
        }
        // Add the appropriate icon based on whether the body is collapsed or not
        if (body.classList.contains('d-none')) {
            const icon = document.createElement('i');
            icon.classList.add('collapse-icon');
            icon.classList.add('fas');
            icon.classList.add('fa-chevron-circle-down');
            //kt-portlet__head-icon

            head_label.prepend(icon);
        }
    }

    constructor(
        injector: Injector,
        private _eventService: EventServiceProxy,
        private _router: Router,
        private el: ElementRef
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
    toggleEnableWallet() {
        this.event.settings.enableWallet = !this.event.settings.enableWallet;
        this.saveSettings();
    }
    toggleServiceFees() {
        this.event.settings.enableServiceFee = !this.event.settings.enableServiceFee;
        this.saveSettings();
    }
    toggleTaxationFees() {
        this.event.settings.enableTaxationFee = !this.event.settings.enableTaxationFee;
        this.saveSettings();
        this._router.navigate([this._router.url]);
    }
    pickServiceFee() {
        console.log('pickServiceFee');
    }
    pickServiceFeeType(isPercentage: boolean) {
        this.isServiceFeePercentage = isPercentage;
        console.log('pickServiceFeeType');
        console.log(isPercentage);
        console.log(this.isServiceFeePercentage);
    }
    toggleServiceFeeType() {
        this.isServiceFeePercentage = !this.isServiceFeePercentage;
    }
    toggleSelectionRaffle() {
        this.event.settings.enableSelectionRaffle = !this.event.settings.enableSelectionRaffle;
        this.saveSettings();
        this._router.navigate([this._router.url]);
    }
    toggleEnableReservations() {
        this.event.settings.enableReservations = !this.event.settings.enableReservations;
        this.saveSettings();
        this._router.navigate([this._router.url]);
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

    multiRegDiscounts: { quantity: number; discountPercent: number }[];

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
            { quantity: 10, discountPercent: this.event.settings.multiRegPackageDiscountFor10 },
        ];

        if (this.event.settings.enableServiceFee && this.event.settings.serviceFee > 0) {
            this.isServiceFeePercentage = false;
        }
    }
    isServiceFeePercentage = true;
    saving = false;

    // Getters and setters for properties not in EventDto interface
    get eventTimeZoneId(): string | undefined {
        return (this.event as any).timeZoneId;
    }
    set eventTimeZoneId(value: string | undefined) {
        (this.event as any).timeZoneId = value;
    }

    get eventSeriesTag(): string | undefined {
        return (this.event as any).eventSeriesTag;
    }
    set eventSeriesTag(value: string | undefined) {
        (this.event as any).eventSeriesTag = value;
    }

    get lrSalesEventID(): number | undefined {
        return (this.event as any).lrSalesEventID;
    }
    set lrSalesEventID(value: number | undefined) {
        (this.event as any).lrSalesEventID = value;
    }

    get lrForEventId(): number | undefined {
        return (this.event as any).lrForEventId;
    }
    set lrForEventId(value: number | undefined) {
        (this.event as any).lrForEventId = value;
    }

    saveSettings() {
        this.saving = true;
        if (this.isServiceFeePercentage) {
            this.event.settings.serviceFee = 0;
        } else {
            this.event.settings.serviceFeePercentage = 0;
        }
        // if (!this.event.settings.enableServiceFee)
        // {
        //     this.event.settings.serviceFee = 0;
        //     this.event.settings.serviceFeePercentage = 0;
        // }
        // if (!this.event.settings.enableTaxationFee)
        // {
        //     this.event.settings.taxationFee = 0;
        //     this.event.settings.taxationFeePercentage = 0;
        // }

        this._eventService
            .updateAllSettings(this.event.id, this.event.settings)
            .pipe(finalize(() => (this.saving = false)))
            .subscribe(
                (result) => {
                    this.notify.success(this.l('SuccessfullySaved'));
                    this.eventDataService.refresh();
                },
                () => {
                    this.message.error(this.l('ErrorSaving'));
                }
            );
    }

    //one off setting

    setPowerBIWorkspaceId() {
        this.saving = true;
        this._eventService
            .setPowerBIWorkspaceId(this.event.id, this.event.settings.powerBIWorkspaceId)
            .pipe(finalize(() => (this.saving = false)))
            .subscribe(
                (result) => {
                    this.notify.success(this.l('SuccessfullySaved'));
                    this.eventDataService.refresh();
                },
                () => {
                    this.message.error(this.l('ErrorSaving'));
                }
            );
    }

    saveEventBasicInfo() {
        this.saving = true;
        const updateInput = {
            id: this.event.id,
            name: this.event.name,
            startDay: this.event.startDay,
            endDay: this.event.endDay,
            timeZoneId: (this.event as any).timeZoneId,
            eventSeriesTag: (this.event as any).eventSeriesTag,
            lrSalesEventID: (this.event as any).lrSalesEventID,
            lrForEventId: (this.event as any).lrForEventId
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

    openResetAbandonmentModal() {
        this.resetAbandonmentModal.show();
    }
}
