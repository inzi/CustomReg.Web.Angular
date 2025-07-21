import { Component, Injector, Input, HostListener } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ComponentCanDeactivate } from '@app/shared/common/pending-changes-guard';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { DragulaService } from 'ng2-dragula';

import { FormDefinitionDto, FieldDto } from '@shared/service-proxies/service-proxies';
import { SelectedFieldService } from './selected-field.service';

import * as _ from 'lodash';
import { AppComponentBase } from '@shared/common/app-component-base';
import { fadeInOutAnimation } from '@shared/animations/componentTransition';
import { FormBuilderService } from '@app/main/event/settings/forms/form-builder/formbuilder.service';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'form-builder',
    templateUrl: './form-builder.component.html',
    styleUrls: ['./form-builder.component.less'],
    viewProviders: [DragulaService],
    animations: [appModuleAnimation(), fadeInOutAnimation()]
})
export class FormBuilderComponent extends AppComponentBase implements ComponentCanDeactivate {

    isDirty = false;

    saving: boolean;

    private _formId: string;
    get formId(): string {
        return this._formId;
    }
    @Input() set formId(value: string) {
        this._formId = value;

        this._formBuilderService.getFormDefinition(this.event.id, this._formId);
    }

    get formName() { return this._formBuilderService.formName; }

    formDefinition: FormDefinitionDto;

    get toolboxFields(): FieldDto[] { return this._formBuilderService.visibleToolboxFields; }
    currentSelectedField: any = undefined;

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
        private _route: ActivatedRoute,
        _dragula: DragulaService,
        private _formBuilderService: FormBuilderService,
        private _selectedFieldService: SelectedFieldService,
        injector: Injector
    ) {
        super(injector);

        this._route.params.subscribe(params => {
            this.formId = params['id'];
        });

        this._formBuilderService.formDefinition$.subscribe(f => {
            this.formDefinition = f;
            this.resetToolbox();
            this.resetAllHighlights();
            this.isDirty = false;
        });
        // _dragula TODO
        // _dragula.createGroup('register-steps-bag', {
        //     accepts: function () {
        //         return true;
        //     },
        //     copy: function (el, source) {
        //         let isFromForm = source.className === 'selected-tools';
        //         if (isFromForm) {
        //             return false;
        //         } else { return el.dataset.unique === 'false'; }
        //     }
        // });

        //fired every time the items are moved and the model updates.  Does not fire if items are spilled or not moved.
        // _dragula.dropModel.subscribe((value) => {
        //     const [, , target, source] = value;

        //     let goingFromFormBackToToolbox = source.className === 'selected-tools' && target.className.indexOf('tool-group') >= 0;
        //     if (goingFromFormBackToToolbox) {
        //         this.resetAllHighlights();
        //     }

        //     this.resetToolbox();

        //     this.isDirty = true;
        // });


        this._selectedFieldService.selectedFieldChanged$.subscribe(field => {
            this.currentSelectedField = field;
            this.isDirty = true;
        });
    }

    resetToolbox() {
        this._formBuilderService.calculateToolboxFields();
    }

    resetAllHighlights() {
        this.currentSelectedField = undefined;
    }

    saveFormDefinition(): void {
        this.saving = true;
        this._formBuilderService.saveFormDefinition()
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.isDirty = false;
                this.notify.info(this.l('SavedSuccessfully'));
            });
    }

    @HostListener('window:beforeunload')
    canDeactivate(): boolean {
        return !this.isDirty;
    }
}
