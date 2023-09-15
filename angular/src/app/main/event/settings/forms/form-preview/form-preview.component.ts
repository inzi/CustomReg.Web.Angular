import { Component, Injector, ViewChild, Input, OnInit } from '@angular/core';
import { Router, ActivatedRoute, Params } from '@angular/router';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';

import { FormBuilderService } from '@app/main/event/settings/forms/form-builder/formbuilder.service';

import { Observable } from 'rxjs';
import * as _ from 'lodash';
import { RenderFormComponent } from '@app/shared/formrenderer';

@Component({
    selector: 'form-preview',
    templateUrl: './form-preview.component.html',
    styleUrls: ['./form-preview.component.less'],
  animations: [appModuleAnimation()]
})
export class FormPreviewComponent extends AppComponentBase {

    formId: string;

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
    }

}
