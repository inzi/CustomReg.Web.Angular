import { Component, OnInit, Input, OnChanges, Injector } from '@angular/core';
import { EventStatisticsDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
  selector: 'widget-registration-trend',
  templateUrl: './registration-trend.component.html',
  styleUrls: ['./registration-trend.component.css']
})
export class RegistrationTrendComponent extends AppComponentBase implements OnChanges {

  @Input() eventStatistics: EventStatisticsDto = null;

  registrantsTrendData: any;
  registrantsTrendColors = [];

  constructor(injector: Injector) {
    super(injector);
  }

  ngOnChanges() {
    this.registrantsTrendColors = [];
    if (this.eventStatistics && this.eventStatistics.registrantsByDay.length) {
      this.registrantsTrendData = [{
        'name': this.eventStatistics.name,
        'series': this.eventStatistics.registrantsByDay.map(x => ({
          'name': x.name,
          'value': x.value
        }))
      }];
      this.registrantsTrendColors.push({
        'name': this.eventStatistics.name,
        'value': '#646c9a'
      });
    } else {
      this.registrantsTrendData = null;
    }
  }

}
