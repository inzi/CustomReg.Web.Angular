import { Component, Injector, ViewChild, AfterViewInit, OnInit, ElementRef, Input } from '@angular/core';
import { EventServiceProxy, EventStatisticsDto } from '@shared/service-proxies/service-proxies';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
    selector: 'widget-high-level',
    templateUrl: './high-level.component.html',
    styleUrls: ['./high-level.component.css']
})
export class HighLevelComponent extends AppComponentBase implements OnInit {

    @Input() eventStatistics: EventStatisticsDto = null;

    salesTotalCounter = 0;
    registrantsTotalCounter = 0;
    pendingRegistrantsCounter = 0;
    verifiedRegistrantsCounter = 0;

    constructor(
        injector: Injector,
        private _eventService: EventServiceProxy
    ) {
        super(injector);
    }

    ngOnInit() {
    }

}
