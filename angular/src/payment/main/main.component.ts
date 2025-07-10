import { Component, OnInit, Injector, Input } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { AppComponentBase } from '@shared/common/app-component-base';
import {
    RegistrantServiceProxy,
    EventAttendeePortalSettings,
    EventServiceProxy,
    FormForRenderDto,
    ProductSaleListDto,
    EventPaymentPortalSettings,
} from '@shared/service-proxies/service-proxies';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'payment-main',
    templateUrl: './main.component.html',
    styleUrls: ['./main.component.css'],
})
export class PaymentMainComponent extends AppComponentBase implements OnInit {
    id: string;
    registrantId: string;
    @Input() settings: EventPaymentPortalSettings;

    formForRender: FormForRenderDto;
    invalidFormMessage: { header: string; body: string };

    constructor(
        injector: Injector,
        private _route: ActivatedRoute,
        private _registrantAppService: RegistrantServiceProxy,
        private _eventAppService: EventServiceProxy
    ) {
        super(injector);

        this._route.params.subscribe((params) => {
            let urlPart = params['eventId'];
            let urlPart2 = params['registrantId'];
            let urlPart3 = params['token'];

            this.loading = true;
            this.registrantId = params['registrantId'];
            // console.log('registrantId', this.registrantId);
            this._eventAppService
                .getPaymentPortalFormForRenderByUrlPart(urlPart, urlPart2, urlPart3)
                .pipe(
                    finalize(() => {
                        this.loading = false;
                    })
                )
                .subscribe((result) => {
                    if (result) {
                        this.formForRender = result;
                    }
                });
        });
    }

    loading = false;

    ngOnInit() {
        this.loading = true;

        this._route.params.subscribe((params) => {
            let eventId = params['eventId'];
            this.id = params['registrantId'];

            this._eventAppService.getPaymentPortalSettings(eventId).subscribe((settings) => {
                this.settings = settings;
            });
        });
    }
}
