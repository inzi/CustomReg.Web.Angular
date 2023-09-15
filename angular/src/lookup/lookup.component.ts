import { Component, ViewContainerRef, OnInit, AfterViewInit, Injector } from '@angular/core';

@Component({
    templateUrl: './lookup.component.html',
    styleUrls: ['./lookup.component.less']
})
export class LookupComponent implements OnInit, AfterViewInit {

    private viewContainerRef: ViewContainerRef;

    public constructor(
        injector: Injector) {
    }

    ngOnInit(): void {

    }

    ngAfterViewInit(): void {

    }
}

