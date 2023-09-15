import { Component, Input, ViewChild, ElementRef, Injector, AfterViewInit, OnChanges } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ReportsServiceProxy } from '@shared/service-proxies/service-proxies';
import { bind } from 'lodash';

import * as pbi from 'powerbi-client';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'powerbi-report',
    templateUrl: './powerbi-report.component.html',
    styleUrls: ['./powerbi-report.component.css']
})
export class PowerBiReportComponent extends AppComponentBase implements OnChanges {

    loading = false;

    constructor(
        injector: Injector,
        private reportsService: ReportsServiceProxy,
    ) {
        super(injector);
    }

    @ViewChild('reportContainer', null) reportElement: ElementRef;

    ngOnChanges() {
        if(this.workspaceId && this.reportId) {
            this.showReport();
        }
    }

    @Input() workspaceId: string = undefined;
    @Input() reportId: string = undefined;

    showReport() {
        this.loading = true;
        this.reportsService.embedPowerBiReport(this.workspaceId, this.reportId)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {

                let models = pbi.models;
                
                let accessToken = result.embedToken.token;
                let embedUrl = result.embedReports[0].embedUrl;
                let embedReportId = result.embedReports[0].reportId;

                let embedConfiguration: pbi.models.IReportEmbedConfiguration = {
                    type: 'report',
                    tokenType: models.TokenType.Embed,
                    accessToken: accessToken,
                    embedUrl: embedUrl,
                    id: embedReportId,
                    permissions: models.Permissions.Read,
                    settings: {
                        // Enable this setting to remove gray shoulders from embedded report
                        // background: models.BackgroundType.Transparent,
                        filterPaneEnabled: true,
                        navContentPaneEnabled: true
                    }
                };            

                this.bindConfig(embedConfiguration);
            });
    }

    powerbiService = new pbi.service.Service(pbi.factories.hpmFactory, pbi.factories.wpmpFactory, pbi.factories.routerFactory);
    report: pbi.Embed;

    bindConfig(embedConfiguration) {
                // Grab the reference to the div HTML element that will host the report.
                let reportContainer = this.reportElement.nativeElement;

                // Embed the report and display it within the div container.
                this.report = this.powerbiService.embed(reportContainer, embedConfiguration);
    }

}
