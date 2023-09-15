import { Component, OnInit, Injector, Input } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { AppComponentBase } from '@shared/common/app-component-base';
import { EventServiceProxy, ExhibitingCompanyDetailsDto, ExhibitingCompanyServiceProxy } from '@shared/service-proxies/service-proxies';

@Component({
    selector: 'exhibitor-login',
    templateUrl: './exhibitor-login.component.html',
    styleUrls: ['./exhibitor-login.component.css']
})
export class ExhibitorLoginComponent extends AppComponentBase {

    eventId = 0;
    email = '';

    done = false;

    constructor(
        injector: Injector,
        private _route: ActivatedRoute,
        private _eventAppService: EventServiceProxy,
        private _exhibitingCompanyService: ExhibitingCompanyServiceProxy
    ) {
        super(injector);
        this._route
            .params
            .subscribe(params => {
                this.eventId = params['eventId'];
            });
    }

    login() {
        this.message.confirm(
            'We will resend the welcome email which contains a link to login.',
            'Resend welcome email?',
            result => {
                if (result) {
                    this._exhibitingCompanyService.sendLoginEmail(this.eventId, this.email)
                        .subscribe(() => {
                            this.notify.success('Welcome email sent');
                            this.done = true;
                        });
                }
            });
    }
}
