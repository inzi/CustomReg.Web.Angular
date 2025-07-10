import { Component, ViewContainerRef, OnInit, AfterViewInit, Injector } from '@angular/core';

@Component({
    templateUrl: './regandgo.component.html',
    styleUrls: ['./regandgo.component.less']
})
export class RegAndGoComponent implements OnInit, AfterViewInit {

    private viewContainerRef: ViewContainerRef;

    public constructor(
        injector: Injector) {
    }

    ngOnInit(): void {
        
    }

    ngAfterViewInit(): void {
        
    }
}

