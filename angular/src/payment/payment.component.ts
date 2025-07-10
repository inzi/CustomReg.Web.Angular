import { Component, ViewContainerRef, Injector, AfterViewInit, OnInit, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
    EventAttendeePortalSettings,
    EventAttendeePortalSettingsDto,
    EventPaymentPortalSettings,
    EventServiceProxy,
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';

@Component({
    templateUrl: './payment.component.html',
    styleUrls: ['./payment.component.css'],
})
export class PaymentComponent implements AfterViewInit {
    private viewContainerRef: ViewContainerRef;

    currentYear: number = moment().year();

    id: string;

    @Input() settings: EventPaymentPortalSettings;

    public constructor(
        injector: Injector,
        private _route: ActivatedRoute,
        private _eventAppService: EventServiceProxy
    ) {
        this._route.params.subscribe((params) => {
            let eventId = params['eventId'];
            this.id = params['registrantId'];

            this._eventAppService.getPaymentPortalSettings(eventId).subscribe((settings) => {
                this.settings = settings;
            });
        });
    }

    // get formCSSClasses() {
    //     var eventNameClass = '';
    //     if (this.settings && this.settings.eventName) {
    //         eventNameClass = 'cri-area-payment-' + this.settings.eventName.toLowerCase().replace(/ /g, '-');
    //     }
    //     var classes = ['cri-area', 'cri-area-payment', eventNameClass];
    //     return classes.join(' ');
    // }

    ngAfterViewInit() {
        setTimeout(() => (document.body.className = 'kt-page'), 1000); //remove other styles from body
    }
}
