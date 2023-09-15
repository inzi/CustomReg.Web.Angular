import { Component, ViewContainerRef, OnInit, AfterViewInit, Injector } from '@angular/core';

@Component({
    templateUrl: './onsite.component.html',
    styleUrls: ['./onsite.component.less']
})
export class OnsiteComponent implements OnInit, AfterViewInit {

    private viewContainerRef: ViewContainerRef;

    public constructor(
        injector: Injector) {
    }

    ngOnInit(): void {
        
    }

    ngAfterViewInit(): void {
        
    }
}

