import { Component, Injector, OnInit } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';

import { EventServiceProxy, FormListDto, FormEditDetailsDto, FormType } from '@shared/service-proxies/service-proxies';

import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { DateTime } from 'luxon';
import * as moment from 'moment';

@Component({
    selector: 'form-manager',
    templateUrl: './form-manager.component.html',
    styleUrls: ['./form-manager.component.less'],
    animations: [appModuleAnimation()]
})
export class FormManagerComponent extends AppComponentBase implements OnInit {

    forms: FormListDto[];
    formTypes = FormType;

    loading = true;
    saving = false;
    editingDetailsFor: FormListDto;
    modelToSave: {
        type: FormType | undefined,
        name: string | undefined,
        description: string | undefined,
        isActive: boolean | undefined,
        activeUntil: Date | undefined,
        inactiveHtmlContent: string | undefined
    };

    swapEnabled = false;
    swappingForm1: FormListDto;

    editorModules = {
        toolbar: [
            ['bold', 'italic', 'underline', 'strike'],        // toggled buttons
            [{ 'align': [] }],                                // text align buttons
            [{ 'list': 'ordered'}, { 'list': 'bullet' }],    // lists
            [{ 'size': ['small', false, 'large', 'huge'] }],  // custom dropdown
            [{ 'header': [1, 2, 3, 4, 5, 6, false] }],       // headers
            [{ 'color': [] }, { 'background': [] }],          // dropdown with colors
            [{ 'font': [] }],                                 // font family
            [{ 'indent': '-1'}, { 'indent': '+1' }],         // outdent/indent
            [{ 'direction': 'rtl' }],                         // text direction
            [{ 'script': 'sub'}, { 'script': 'super' }],     // subscript/superscript
            ['blockquote', 'code-block'],                     // blocks
            ['link', 'image', 'video', 'formula', 'table'],   // embeds
            ['hr'],                                           // horizontal rule
            ['clean']                                         // remove formatting
        ]
    };

    constructor(
        private _eventService: EventServiceProxy,
        injector: Injector
    ) {
        super(injector);

    }

    ngOnInit() {
        this.getForms();
    }

    getForms(): void {
        this.loading = true;
        this._eventService.getForms(this.event.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                this.forms = result.items;
            });
    }

    getFormTypeName(number: FormType) {
        switch (number) {
            case FormType.CreateAttendee:
                return this.l('CreateAttendee');
            case FormType.CreateExhibitor:
                return this.l('CreateExhibitor');
            default:
                return 'Public';
        }
    }

    editDetails(form: any) {
        this.editingDetailsFor = form;
        this.modelToSave = {
            ...form,
            // Only convert activeUntil if it exists
            activeUntil: form.activeUntil ? moment(form.activeUntil).toDate() : null
        };
    }


    save() {
        this.saving = true;

        let dto = new FormEditDetailsDto({
            type: this.modelToSave.type,
            name: this.modelToSave.name,
            description: this.modelToSave.description,
            isActive: this.modelToSave.isActive,
            activeUntil: this.modelToSave.activeUntil ? DateTime.fromJSDate(this.modelToSave.activeUntil) : undefined,
            inactiveHtmlContent: this.modelToSave.inactiveHtmlContent,
            formSettings: undefined
        });

        this._eventService.putFormDetails(this.event.id, this.editingDetailsFor.id, dto)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                Object.assign(this.editingDetailsFor, this.modelToSave);
                this.editingDetailsFor = null;
                // Clear swap state when saving
                this.cancelSwap(); 
                this.eventDataService.refresh();
                this.notify.success(this.l('SavedSuccessfully'));
                this.getForms();
            });
    }

    addForm() {
        this.saving = true;
        this._eventService.createForm(this.event.id, FormEditDetailsDto.fromJS({ name: 'New Form', isActive: false }))
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.getForms();
                this.editingDetailsFor = null;
                this.notify.success(this.l('AddedSuccessfully'));
            });
    }

    copy() {
        this.saving = true;
        this._eventService.copyForm(this.event.id, this.editingDetailsFor.id)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.getForms();
                this.editingDetailsFor = null;
                // Clear swap state when copying
                this.cancelSwap(); 
                this.notify.success(this.l('CopiedSuccessfully'));
            });
    }

    swap(form: FormListDto): void {
        this.swapEnabled = true;
        this.swappingForm1 = form;
    }
    saveSwap(formToSwap: FormListDto): void {
        this.message.confirm(
            '','',
            isConfirmed => {
                if (isConfirmed) {
                    this._eventService.swapForms(this.event.id, this.swappingForm1.id, formToSwap.id)
                        .pipe(finalize(() => this.saving = false))
                        .subscribe(() => {
                            this.notify.success(this.l('SavedSuccessfully'));
                        });
                }
            }
        );
    }
    cancelSwap(): void {
        this.swapEnabled = false;
        this.swappingForm1 = null;
    }

    cancel(): void {
        this.editingDetailsFor = null;
        // Clear swap state when canceling
        this.cancelSwap(); 
    }

    delete(): void {
        this.message.confirm(
            '','',
            isConfirmed => {
                if (isConfirmed) {
                    this.saving = true;
                    this._eventService.deleteForm(this.event.id, this.editingDetailsFor.id)
                        .pipe(finalize(() => this.saving = false))
                        .subscribe(() => {
                            this.getForms();
                            this.editingDetailsFor = null;
                            // Clear swap state when deleting
                            this.cancelSwap(); 
                            this.notify.success(this.l('SuccessfullyDeleted'));
                        });
                }
            }
        );
    }

}
