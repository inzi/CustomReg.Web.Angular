import { Component, ViewContainerRef, Injector, AfterViewInit } from '@angular/core';
import * as moment from 'moment';

@Component({
    templateUrl: './attendee.component.html',
    styleUrls: ['./attendee.component.less']
})
export class AttendeeComponent implements AfterViewInit {

    private viewContainerRef: ViewContainerRef;

    currentYear: number = moment().year();

    public constructor(
        injector: Injector) {
    }

    ngAfterViewInit() {
        setTimeout(() => document.body.className = 'kt-page', 1000); //remove other styles from body
    }
}

