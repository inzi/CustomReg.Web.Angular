import { Component, Injector, ViewChild, ElementRef } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { EventServiceProxy, ResetAbandonmentActivityInputDto } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';

@Component({
    selector: 'reset-abandonment-modal',
    templateUrl: './reset-abandonment-modal.component.html'
})
export class ResetAbandonmentModalComponent extends AppComponentBase {
    @ViewChild('resetAbandonmentModal', { static: true }) modal: ModalDirective;

    resetToNow = true;
    customDateTime: string = this.formatDateTimeLocal(new Date());
    onlyBeforeEnabled = false;
    onlyBeforeDateTime: string = this.formatDateTimeLocal(new Date());
    saving = false;

    get currentDateTime(): Date {
        return new Date();
    }

    private formatDateTimeLocal(date: Date): string {
        const offset = date.getTimezoneOffset() * 60000;
        const localISOTime = (new Date(date.getTime() - offset)).toISOString().slice(0, 16);
        return localISOTime;
    }

    constructor(
        injector: Injector,
        private _eventService: EventServiceProxy
    ) {
        super(injector);
    }

    show(): void {
        this.resetToNow = true;
        this.customDateTime = this.formatDateTimeLocal(new Date());
        this.onlyBeforeEnabled = false;
        this.onlyBeforeDateTime = this.formatDateTimeLocal(new Date());
        this.modal.show();
    }

    close(): void {
        this.modal.hide();
    }

    resetAbandonmentActivity(): void {
        this.saving = true;

        const resetToTime = this.resetToNow ? moment() : moment(this.customDateTime);
        const onlyBeforeTime = this.onlyBeforeEnabled ? moment(this.onlyBeforeDateTime) : null;

        const input = new ResetAbandonmentActivityInputDto();
        input.tenantId = this.appSession.tenantId;
        input.eventId = this.event.id;
        input.resetToTime = resetToTime;
        input.onlyBeforeTime = onlyBeforeTime;

        // TODO: Call the service method after service proxy refresh
        this._eventService.resetAbandonmentActivity(input)
            .pipe(finalize(() => this.saving = false))
            .subscribe(
                (result) => {
                    this.notify.success(`Successfully updated ${result.updatedCount} abandonment records`);
                    this.close();
                },
                (error) => {
                    this.message.error('Error resetting abandonment activity');
                }
            );

        // // Placeholder until service proxy is refreshed
        // setTimeout(() => {
        //     this.saving = false;
        //     this.notify.info('Service proxy refresh needed to complete this functionality');
        //     this.close();
        // }, 1000);
    }

    onResetToNowChange(): void {
        if (this.resetToNow) {
            this.customDateTime = this.formatDateTimeLocal(new Date());
        }
    }
}