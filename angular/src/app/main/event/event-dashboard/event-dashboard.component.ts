import { Component, OnInit, Injector } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { EventServiceProxy, EventStatisticsDto } from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { finalize } from 'rxjs/operators';
import * as _ from 'lodash';

@Component({
  selector: 'app-event-dashboard',
  templateUrl: './event-dashboard.component.html',
  styleUrls: ['./event-dashboard.component.css'],
  animations: [appModuleAnimation()]
})
export class EventDashboardComponent extends AppComponentBase implements OnInit {

  defaultDateRange: Array<moment.Moment> = [undefined, undefined];

  selectedDateRange: Array<moment.Moment> = [undefined, undefined];

  eventStatistics: EventStatisticsDto;

  loading = false;

  constructor(
    injector: Injector,
    private _eventService: EventServiceProxy
  ) {
    super(injector);
  }

  ngOnInit() {
    this.getEventStatistics(this.selectedDateRange);
  }

  reset() {
    this.selectedDateRange = [undefined, undefined];
    this.getEventStatistics(this.selectedDateRange);
  }

  getEventStatistics(dates: Array<moment.Moment>): void {
    this.loading = true;
    this._eventService.getEventStatistics(this.event.id, dates[0], dates[1])
      .pipe(finalize(() => this.loading = false))
      .subscribe((result) => {
        this.eventStatistics = result;
      });
  }

}

