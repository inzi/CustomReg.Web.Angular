import { Component, ViewChild, Injector, ElementRef, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { EventServiceProxy, CreateEventInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { DateTime } from 'luxon';
import { finalize } from 'rxjs/operators';
import { DateTimeService } from '@app/shared/common/timing/date-time.service';

@Component({
    selector: 'createEventModal',
    templateUrl: './create-event-modal.component.html',
    styleUrls: ['./create-event-modal.component.css']
})
export class CreateEventModalComponent extends AppComponentBase {

    @Output() modalSave = new EventEmitter<CreateEventInput>();

    @ViewChild('modal') modal: ModalDirective;
    @ViewChild('nameInput') nameInput: ElementRef;

    createEvent = new CreateEventInput();

    active = false;
    saving = false;

    name = 'Your Event ' + DateTime.now().plus({months: 6}).year; // + moment().add(6, 'months').year();

    selectedDateRange: DateTime[] = [
        this._dateTimeService.getStartOfDay().plus({months: 6}),
        this._dateTimeService.getStartOfDay().plus({months: 6, days: 5})
    ];
    constructor(
        injector: Injector,
        private _eventService: EventServiceProxy,
        private _dateTimeService: DateTimeService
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
            startDay:this.selectedDateRange[0] ? this.selectedDateRange[0] : undefined, // moment.utc(this.selectedDateRange[0]).startOf('day') : undefined,
            endDay: this.selectedDateRange[1] ? this.selectedDateRange[0] : undefined //moment.utc(this.selectedDateRange[1]).endOf('day') : undefined
        });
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
