import { Component, Injector, ViewChild, Input, ElementRef, OnInit } from '@angular/core';
import { Router, ActivatedRoute, Params } from '@angular/router';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';

import { FormBuilderService } from '@app/main/event/settings/forms/form-builder/formbuilder.service';
import { FormDefinitionDto, StepDto, FieldDto } from '@shared/service-proxies/service-proxies';

import { Observable } from 'rxjs';
import * as _ from 'lodash';
import { RenderFormComponent } from '@app/shared/formrenderer';

@Component({
    selector: 'form-designer',
    templateUrl: './form-designer.component.html',
    styleUrls: ['./form-designer.component.less'],
    animations: [appModuleAnimation()]
})
export class FormDesignerComponent extends AppComponentBase implements OnInit {

    @Input() formId: string;

    @ViewChild('formRenderer', {static: false}) formRenderer: RenderFormComponent;

    formDefinition: FormDefinitionDto;

    showAdvanced = false;

    ngOnInit() {
        this.load();
    }

    load(): void {
        this._formBuilderService.getFormDefinition(this.event.id, this.formId);
    }
    reload(): void {
        this.formDefinition = null;
        this._formBuilderService.getFormDefinition(this.event.id, this.formId);
    }

    constructor(
        private _router: Router,
        private _route: ActivatedRoute,
        private _formBuilderService: FormBuilderService,
        injector: Injector
    ) {
        super(injector);

        this._route.params.subscribe(params => {
            this.formId = params['id'];
        });

        this._formBuilderService.formDefinition$.subscribe(f => this.formDefinition = f);
    }


    save(): void {
        this._formBuilderService.saveFormDefinition()
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.reload();
            });
    }

    saveAndNavigate(): void {
        this._formBuilderService.saveFormDefinition()
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                if (this.isGranted('Pages.Tenant.Event.Settings.FormManagement.Preview')) {
                    this._router.navigate(['../../preview', this.formId], { relativeTo: this._route });
                } else {
                    this._router.navigate(['../../manage', this.formId], { relativeTo: this._route });
                }
            });
    }

}
