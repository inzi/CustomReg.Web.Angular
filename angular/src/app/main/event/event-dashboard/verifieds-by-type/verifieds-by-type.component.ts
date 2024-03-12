import { Component, OnChanges, Input } from '@angular/core';
import { EventStatisticsDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'widget-verifieds-by-type',
  templateUrl: './verifieds-by-type.component.html',
  styleUrls: ['./verifieds-by-type.component.css']
})
export class VerifiedsByTypeComponent implements OnChanges {

  @Input() eventStatistics: EventStatisticsDto = null;

  chartData: any[] = [];
  view: any[] = [700, 300];
  scheme: any = {
    name: 'custom',
    selectable: true,
    group: 'Ordinal',
    domain: [
      '#5867dd', '#e8ecfa'
    ]
  };

  constructor() { }

  ngOnChanges() {
    this.chartData = this.eventStatistics ?
      this.eventStatistics.registrantsVerifiedByType
        .map(x => {
          let allOfThisType = this.eventStatistics.registrantsByType.find(r => r.name === x.name).value;
          let unverifiedOfThisType = allOfThisType - x.value;
          return {
            'name': x.name || 'Unknown',
            'series': [
              {
                'name': 'Verified',
                'value': x.value
              },
              {
                'name': 'To Verify',
                'value': unverifiedOfThisType
              }
            ]
          };
        })
      : [];
  }

}
