import { Component, OnInit, OnChanges, Input, AfterViewInit } from '@angular/core';
import { EventStatisticsDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'widget-registrant-types',
  templateUrl: './registrant-types.component.html',
  styleUrls: ['./registrant-types.component.css']
})
export class RegistrantTypesComponent implements OnInit, AfterViewInit {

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

  containerWidth: number;
  containerHeight: number;

  constructor() { }

  ngOnInit() {
    this.updateChartSize();
  }

  ngAfterViewInit() {
    this.updateChartSize();
  }

  onResize() {
    this.updateChartSize();
  }

  private updateChartSize() {
    const container = document.querySelector('.chart-container');
    if (container) {
      this.containerWidth = container.clientWidth;
      this.containerHeight = Math.min(container.clientHeight, container.clientWidth * 0.7); // Maintain aspect ratio
    }
  }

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
