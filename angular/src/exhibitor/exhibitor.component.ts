import { Component, ViewContainerRef, Injector, OnInit } from '@angular/core';
import * as moment from 'moment';
import { ActivatedRoute } from '@angular/router';
import { EventServiceProxy } from '@shared/service-proxies/service-proxies';


@Component({
    templateUrl: './exhibitor.component.html',
    styleUrls: ['./exhibitor.component.less']
})
export class ExhibitorComponent implements OnInit {

    private viewContainerRef: ViewContainerRef;

    currentYear: number = moment().year();

    topContent;
    bottomContent;

    public constructor(
        private route: ActivatedRoute,
        private _eventAppService: EventServiceProxy) {
    }

    ngOnInit() {
        let eventId = this.route.snapshot.params.eventId;

        this._eventAppService.getExhibitorPortalSettings(eventId)
            .subscribe(settings => {
                this.topContent = settings.topContent;
                this.bottomContent = settings.bottomContent;
            });
    }
}

