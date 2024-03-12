import { Component, OnInit, OnChanges, Input } from '@angular/core';
import { EventStatisticsDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'widget-registrant-types',
  templateUrl: './registrant-types.component.html',
  styleUrls: ['./registrant-types.component.css']
})
export class RegistrantTypesComponent implements OnChanges {

  @Input() eventStatistics: EventStatisticsDto = null;

  chartData: any[] = [];
  view: any[] = [700, 300];
  scheme: any = {
    name: 'custom',
    selectable: true,
    group: 'Ordinal',
    domain: [
      '#00c5dc', '#ffb822', '#716aca', '#0abb87',
    ]
  };

  constructor() { }

  ngOnChanges() {
    this.chartData = this.eventStatistics ?
      this.eventStatistics.registrantsByType
        .map(x => ({ 'name': x.name || 'Unknown', 'value': x.value }))
      : [];
  }

  breakItDown() {
    if (window.confirm('Break it Down?')) {
      window.alert('Breakdown mode activated!');
    }
  }

}
