import { Component, ViewChild, OnChanges, Injector, Input, Output, EventEmitter, ElementRef } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { EventServiceProxy, ExhibitingCompanyDetailsDto, FormType } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { RenderFormComponent } from '@app/shared/formrenderer';

import * as _ from 'lodash';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';

@Component({
    selector: 'add-exhibitor-modal',
    templateUrl: './add-exhibitor-modal.component.html',
    styleUrls: ['./add-exhibitor-modal.component.css']
})
export class AddExhibitorModalComponent extends AppComponentBase implements OnChanges {

    @Input() eventId: number;
    @Input() exhibitingCompany: ExhibitingCompanyDetailsDto;

    @ViewChild('addModal', {static: false}) modal: ModalDirective;

    formId: string = null;

    @ViewChild('addExhibitorForm', {static: false}) addExhibitorForm: RenderFormComponent;

    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

    active = false;
    loading = false;
    saving = false;

    constructor(
        injector: Injector,
        private _eventService: EventServiceProxy
    ) {
        super(injector);
    }

    ngOnChanges() {
        if (this.eventId) {
            this.tryToGetCreateExhibitorForm(this.eventId).subscribe(_ => _); //prefetch this
        }
    }

    tryToGetCreateExhibitorForm(eventId: number): Observable<string> {
        return this._eventService.getFormByType(eventId, FormType.CreateExhibitor)
            .pipe(
                map(form => form.id),
                tap(formId => this.formId = formId)
            );
    }

    show(): void {
        if (this.formId) {
            this.active = true;
            this.modal.show();
        } else {
            this.tryToGetCreateExhibitorForm(this.eventId).subscribe(formId => {
                if (formId) {
                    this.active = true;
                    this.modal.show();
                } else {
                    this.message.info('This form has not been configured yet.');
                }
            });
        }
    }

    reset(): void {
        if (this.addExhibitorForm && this.addExhibitorForm.completed) {
            this.addExhibitorForm.reset();
        } else {
            this.message.confirm('You will lose all data on this form.',
                isConfirmed => {
                    if (isConfirmed) {
                        this.addExhibitorForm.reset();
                    }
                }
            );
        }
    }

    close(): void {
        if (this.addExhibitorForm.completed) {
            this.addExhibitorForm.reset();
            this.active = false;
            this.modal.hide();
        } else {
            this.message.confirm('You will lose all data on this form.',
                isConfirmed => {
                    this.addExhibitorForm.reset();
                    if (isConfirmed) {
                        this.active = false;
                        this.modal.hide();
                    }
                }
            );
        }
    }

}
