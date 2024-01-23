import { Component, Injector, OnDestroy, OnInit } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { EmbedReport, PowerBiReportDto, ReportsServiceProxy } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import * as pbi from 'powerbi-client';
import { DateTime } from 'luxon';

@Component({
  selector: 'app-powerbi-workspace',
  templateUrl: './powerbi-workspace.component.html',
  styleUrls: ['./powerbi-workspace.component.css']
})
export class PowerBiWorkspaceComponent extends AppComponentBase implements AppComponentBase, OnInit {

  constructor(
    private injector: Injector,
    private reportsService: ReportsServiceProxy) {
    super(injector);
  }

  loading = false;

  reports: PowerBiReportDto[] = [];
  activeReport: PowerBiReportDto;

  ngOnInit() {
    this.embedWorkspace();
  }

  embedWorkspace() {
    if (this.event.settings.powerBIWorkspaceId) {
      this.loading = true;
      this.reportsService.getAdvancedReports(this.event.id)
        .pipe(finalize(() => this.loading = false))
        .subscribe(result => {
          this.reports = result;

          //show first report
          if (this.reports.length && !this.activeReport) {
            this.show(this.reports[0]);
          }
        });
    }
  }

  show(report: PowerBiReportDto) {
    this.activeReport = report;
  }

}
