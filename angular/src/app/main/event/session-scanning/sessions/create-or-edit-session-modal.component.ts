import { Component, ViewChild, Injector, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { finalize } from 'rxjs/operators';
import { SessionScanningServiceProxy, CreateOrEditSessionDto, SessionScanningConfigDto, SessionDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import * as _ from 'lodash';

@Component({
    selector: 'createOrEditSessionModal',
    templateUrl: './create-or-edit-session-modal.component.html'
})
export class CreateOrEditSessionModalComponent extends AppComponentBase {

    @ViewChild('createOrEditModal', {static: false}) modal: ModalDirective;


    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

    active = false;
    saving = false;

    session: CreateOrEditSessionDto = new CreateOrEditSessionDto();


    constructor(
        injector: Injector,
        private _sessionsServiceProxy: SessionScanningServiceProxy
    ) {
        super(injector);
    }

    show(session: SessionDto, config: SessionScanningConfigDto): void {
        if (!(session && config)) {
            this.session = new CreateOrEditSessionDto({
                id: null,
                name: '',
                location: '',
                restrictAccess: false,
                allowedPackages: [],
                allowedSelections: []
            });
            this.active = true;
            this.modal.show();
        }
        else {
            this.session = new CreateOrEditSessionDto();
            this.session.id = session.id;
            this.session.name = config.name;
            this.session.location = config.location;
            this.session.restrictAccess = config.restrictAccess;
            this.session.allowedPackages = config.allowedPackages.map(x => x.id);
            this.session.allowedSelections = config.allowedSelections.map(x => x.id);

            this.active = true;
            this.modal.show();
        }
    }

    save(): void {
        this.saving = true;
        this._sessionsServiceProxy.createOrEdit(this.event.id, this.session)
            .pipe(finalize(() => { this.saving = false; }))
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close();
                this.modalSave.emit(null);
            });
    }

    close(): void {
        this.active = false;
        this.modal.hide();
    }

    packageSelected(id: string): boolean {
        return this.session && this.session.allowedPackages.some(x => x === id);
    }
    togglePackage(id: string) {
        let foundPackage = this.session.allowedPackages.find(x => x === id);
        if (foundPackage) {
            _.pull(this.session.allowedPackages, foundPackage);
        } else {
            this.session.allowedPackages.push(id);
        }
    }

    selectionSelected(id: string): boolean {
        return this.session && this.session.allowedSelections.some(x => x === id);
    }
    toggleSelection(id: string) {
        let foundSelection = this.session.allowedSelections.find(x => x === id);
        if (foundSelection) {
            _.pull(this.session.allowedSelections, foundSelection);
        } else {
            this.session.allowedSelections.push(id);
        }
    }
}
