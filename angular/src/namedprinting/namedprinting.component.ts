import { Component, ViewContainerRef, OnInit, AfterViewInit, Injector } from '@angular/core';

@Component({
    templateUrl: './namedprinting.component.html',
    styleUrls: ['./namedprinting.component.less']
})
export class NamedPrintingComponent implements OnInit, AfterViewInit {

    private viewContainerRef: ViewContainerRef;

    public constructor(
        injector: Injector) {
    }

    ngOnInit(): void {

    }

    ngAfterViewInit(): void {

    }
}

