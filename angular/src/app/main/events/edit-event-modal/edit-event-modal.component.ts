import { Component, ViewChild, Injector, ElementRef, Output, EventEmitter, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { EventServiceProxy, UpdateEventInput, EventDto, EventListDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { DateTime } from 'luxon';
import * as moment from 'moment';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'editEventModal',
    templateUrl: './edit-event-modal.component.html',
    styleUrls: ['./edit-event-modal.component.css']
})
export class EditEventModalComponent extends AppComponentBase {

    @Output() modalSave = new EventEmitter<UpdateEventInput>();

    @ViewChild('modal') modal: ModalDirective;
    @ViewChild('nameInput') nameInput: ElementRef;

    editEvent = new UpdateEventInput();

    active = false;
    saving = false;

    selectedDateRange = [undefined, undefined];

    constructor(
        injector: Injector,
        private _eventService: EventServiceProxy
    ) {
        super(injector);
    }

    show(event: EventListDto): void {
        this.active = true;
        this.editEvent = new UpdateEventInput({
            id: event.id,
            name: event.name,
            startDay: event.startDay,
            endDay: event.endDay,
            timeZoneId: undefined
        });
        
        // Convert Luxon DateTime objects to JavaScript Date objects for the datepicker
        this.selectedDateRange = [
            event.startDay ? event.startDay.toJSDate() : undefined,
            event.endDay ? event.endDay.toJSDate() : undefined
        ];
        
        this.modal.show();
    }

    onShown(): void {
    }

    save(): void {
        this.saving = true;
        
        // Convert JavaScript Date objects back to Luxon DateTime objects
        this.editEvent.startDay = this.selectedDateRange[0] ? DateTime.fromJSDate(moment.utc(this.selectedDateRange[0]).startOf('day').toDate()) : undefined;
        this.editEvent.endDay = this.selectedDateRange[1] ? DateTime.fromJSDate(moment.utc(this.selectedDateRange[1]).endOf('day').toDate()) : undefined;
        
        this._eventService.updateEvent(this.editEvent)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close();
                this.modalSave.emit(this.editEvent);
            });
    }

    close(): void {
        this.modal.hide();
        this.active = false;
    }
}
