import { Component, ViewChild, Injector, ElementRef, Output, EventEmitter, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { EventServiceProxy, UpdateEventInput, EventDto, EventListDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { DateTime } from 'luxon';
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
        this.editEvent = new UpdateEventInput(event);
        this.selectedDateRange = [event.startDay && event.startDay, event.endDay && event.endDay];
        this.modal.show();
    }

    onShown(): void {
    }

    save(): void {
        this.saving = true;
        this.editEvent.startDay = this.selectedDateRange[0].startOf('day'); //moment.utc(this.selectedDateRange[0]).startOf('day');
        this.editEvent.endDay = this.selectedDateRange[0].endOf('day'); //moment.utc(this.selectedDateRange[1]).endOf('day');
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
