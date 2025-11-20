import { Component, ViewChild, Injector, ElementRef, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { EventServiceProxy, CreateEventInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import * as moment from 'moment';
import { DateTime } from 'luxon';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'createEventModal',
    templateUrl: './create-event-modal.component.html',
    styleUrls: ['./create-event-modal.component.css']
})
export class CreateEventModalComponent extends AppComponentBase {

    @Output() modalSave = new EventEmitter<CreateEventInput>();

    @ViewChild('modal', {static: false}) modal: ModalDirective;
    @ViewChild('nameInput', {static: false}) nameInput: ElementRef;

    createEvent = new CreateEventInput();

    active = false;
    saving = false;

    name = 'Your Event ' + moment().add(6, 'months').year();
    selectedDateRange = [moment().add(6, 'months').toDate(), moment().add(6, 'months').add(3, 'days').toDate()];
    timeZoneId = '';
    eventSeriesTag = '';
    lrSalesEventID: number | null = null;
    lrForEventId: number | null = null;

    constructor(
        injector: Injector,
        private _eventService: EventServiceProxy
    ) {
        super(injector);
    }

    show(): void {
        this.active = true;
        this.modal.show();
    }

    onShown(): void {
    }

    save(): void {
        this.saving = true;
        this.createEvent = new CreateEventInput({
            name: this.name,
            startDay: this.selectedDateRange[0] ? DateTime.fromJSDate(moment.utc(this.selectedDateRange[0]).startOf('day').toDate()) : undefined,
            endDay: this.selectedDateRange[1] ? DateTime.fromJSDate(moment.utc(this.selectedDateRange[1]).endOf('day').toDate()) : undefined
        } as any);
        // Add additional properties that may be needed by the API
        (this.createEvent as any).timeZoneId = this.timeZoneId;
        (this.createEvent as any).eventSeriesTag = this.eventSeriesTag;
        (this.createEvent as any).lrSalesEventID = this.lrSalesEventID;
        (this.createEvent as any).lrForEventId = this.lrForEventId;
        this._eventService.createEvent(this.createEvent)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close();
                this.modalSave.emit(this.createEvent);
            });
    }

    close(): void {
        this.modal.hide();
        this.active = false;
    }
}
