import { Component, ViewContainerRef, OnInit, ViewEncapsulation, Injector, ViewChild, ElementRef, AfterViewChecked, AfterViewInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AppComponentBase } from '@shared/common/app-component-base';
import { AppConsts } from '@shared/AppConsts';
import { EventServiceProxy, FormForRenderDto } from '@shared/service-proxies/service-proxies';

import { DateTime } from 'luxon';
import { finalize } from 'rxjs/operators';

@Component({
    templateUrl: './register.component.html',
    styleUrls: [
        './register.component.less'
    ],
    encapsulation: ViewEncapsulation.None
})
export class RegisterComponent extends AppComponentBase {

    private viewContainerRef: ViewContainerRef;

    formForRender: FormForRenderDto;

    currentYear: number = DateTime.now().year; //moment().year();

    invalidFormMessage: { header: string, body: string };

    loading = true;

    public constructor(
        injector: Injector,
        private _route: ActivatedRoute,
        viewContainerRef: ViewContainerRef,
        private _eventAppService: EventServiceProxy
    ) {
        super(injector);
        this.viewContainerRef = viewContainerRef; // We need this small hack in order to catch application root view container ref for modals

         this._route.params.subscribe(params => {
            let urlPart = params['formURLPart'];
            let urlPart2 = params['formURLPart2'];
            this.loading = true;
            this._eventAppService.getFormForRenderByUrlPart(urlPart,urlPart2)
                .pipe(finalize(() => {
                    this.loading = false;
                }))
                .subscribe(result => {
                    if (result) {
                        this.formForRender = result;
                    } else {
                        this.invalidFormMessage = {
                            header: this.l('InvalidFormUrlMessageHeader'),
                            body: this.l('InvalidFormUrlMessageBody')
                        };
                    }
                });
        });
    }

}
