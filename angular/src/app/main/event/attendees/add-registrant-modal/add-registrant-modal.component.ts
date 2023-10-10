import { Component, ViewChild, OnInit, Injector, Output, EventEmitter, ElementRef } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { EventServiceProxy, FormType } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import * as _ from 'lodash';
import { RenderFormComponent } from '@app/shared/formrenderer';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';


@Component({
    selector: 'add-registrant-modal',
    templateUrl: './add-registrant-modal.component.html',
    styleUrls: ['./add-registrant-modal.component.css']
})
export class AddRegistrantModalComponent extends AppComponentBase implements OnInit {

    @ViewChild('addModal', {static: false}) modal: ModalDirective;

    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

    active = false;
    loading = false;
    saving = false;

    @ViewChild('addAttendeeForm', {static: false}) addAttendeeForm: RenderFormComponent;

    constructor(
        injector: Injector,
        private _eventService: EventServiceProxy
    ) {
        super(injector);
    }

    formId: string = null;
    tryToGetCreateAttendeeForm(): Observable<string> {
        return this._eventService.getFormByType(this.event.id, FormType.CreateAttendee)
            .pipe(
                map(form => form.id),
                tap(formId => this.formId = formId)
            );
    }

    ngOnInit() {
        this.tryToGetCreateAttendeeForm().subscribe(_ => _); //prefetch this
    }

    show(): void {
        if (this.formId) {
            this.active = true;
            this.modal.show();
        } else {
            this.tryToGetCreateAttendeeForm().subscribe(formId => {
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
        if (this.addAttendeeForm && this.addAttendeeForm.completed) {
            this.addAttendeeForm.reset();
        } else {
            this.message.confirm('You will lose all data on this form.',this.l('AreYouSure'),
                isConfirmed => {
                    if (isConfirmed) {
                        this.addAttendeeForm.reset();
                    }
                }
            );
        }
    }

    close(): void {
        if (this.addAttendeeForm.completed) {
            this.addAttendeeForm.reset();
            this.active = false;
            this.modal.hide();
        } else {
            this.message.confirm('You will lose all data on this form.',this.l('AreYouSure'),
                isConfirmed => {
                    if (isConfirmed) {
                        this.addAttendeeForm.reset();
                        this.active = false;
                        this.modal.hide();
                    }
                }
            );
        }
    }

}
