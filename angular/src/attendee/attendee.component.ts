import { Component, ViewContainerRef, Injector, AfterViewInit } from '@angular/core';
import { DateTime } from 'luxon';

@Component({
    templateUrl: './attendee.component.html',
    styleUrls: ['./attendee.component.less']
})
export class AttendeeComponent implements AfterViewInit {

    private viewContainerRef: ViewContainerRef;

    currentYear: number = DateTime.now().year; // moment().year();

    public constructor(
        injector: Injector) {
    }

    ngAfterViewInit() {
        setTimeout(() => document.body.className = 'kt-page', 1000); //remove other styles from body
    }
}

