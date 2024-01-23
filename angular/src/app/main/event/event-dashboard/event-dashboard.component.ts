import { Component, OnInit, Injector } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { EventServiceProxy, EventStatisticsDto } from '@shared/service-proxies/service-proxies';
import { DateTime } from 'luxon';
import { finalize } from 'rxjs/operators';
import * as _ from 'lodash';

@Component({
  selector: 'app-event-dashboard',
  templateUrl: './event-dashboard.component.html',
  styleUrls: ['./event-dashboard.component.css'],
  animations: [appModuleAnimation()]
})
export class EventDashboardComponent extends AppComponentBase implements OnInit {

  defaultDateRange: Array<DateTime> = [undefined, undefined];

  selectedDateRange: Array<DateTime> = [undefined, undefined];

  eventStatistics: EventStatisticsDto;

  loading = false;

  constructor(
    injector: Injector,
    private _eventService: EventServiceProxy
  ) {
    super(injector);
  }

  ngOnInit() {
    console.log('EventDashboardComponent init');
    console.log('EventDashboardComponent', this.activatedRoute.data);
    this.getEventStatistics(this.selectedDateRange);
  }


  reset() {
    this.selectedDateRange = [undefined, undefined];
    this.getEventStatistics(this.selectedDateRange);
  }

  getEventStatistics(dates: Array<DateTime>): void {
    this.loading = true;
    console.log('getEventStatistics', this.event);
    this._eventService.getEventStatistics(this.event.id, dates[0], dates[1])
      .pipe(finalize(() => this.loading = false))
      .subscribe((result) => {
        this.eventStatistics = result;
      });
  }

}

