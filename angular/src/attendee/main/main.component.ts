import { Component, OnInit, Injector, Input } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { AppComponentBase } from '@shared/common/app-component-base';
import { RegistrantServiceProxy, EventAttendeePortalSettings, EventServiceProxy } from '@shared/service-proxies/service-proxies';

@Component({
    selector: 'attendee-main',
    templateUrl: './main.component.html',
    styleUrls: ['./main.component.css']
})
export class AttendeeMainComponent extends AppComponentBase implements OnInit {

    id: string;

    settings: EventAttendeePortalSettings;

    constructor(
        injector: Injector,
        private _route: ActivatedRoute,
        private _registrantAppService: RegistrantServiceProxy,
        private _eventAppService: EventServiceProxy
    ) {
        super(injector);
    }

    loading = false;

    ngOnInit() {
        this.loading = true;

        this._route
            .params
            .subscribe(params => {
                let eventId = params['eventId'];
                this.id = params['registrantId'];

                this._eventAppService.getAttendeePortalSettings(eventId)
                    .subscribe(settings => {
                        this.settings = settings;
                    });
            });
    }

}
