import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { AppCommonModule } from '@app/shared/common/app-common.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { SubheaderModule } from '@app/shared/common/sub-header/subheader.module';

import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { TableModule } from 'primeng/table';

import { AdvancedReportsComponent } from './advanced-reports/advanced-reports.component';
import { PowerBiWorkspaceComponent } from './advanced-reports/powerbi-workspace/powerbi-workspace.component';
import { PowerBiReportComponent } from './advanced-reports/powerbi-workspace/powerbi-report/powerbi-report.component';

import { SalesComponent } from './sales/sales.component';
import { RevenueComponent } from './revenue/revenue.component';
import { PromoCodesComponent } from './promo-codes/promo-codes.component';
import { GeographicComponent } from '@app/main/event/reports/geographic/geographic.component';
import { DemographicsComponent } from '@app/main/event/reports/demographics/demographics.component';
import { StatusComponent } from './filters/status/status.component';
import { ShowAnalysisComponent } from './show-analysis/show-analysis.component';
import { SmsActivityReportComponent } from './sms-activity/sms-activity-report.component';

@NgModule({
    imports: [
        RouterModule.forChild([
            { path: 'advanced', component: AdvancedReportsComponent, data: { permission: 'Pages.Tenant.Event.Reports' } },
            { path: 'sales', component: SalesComponent, data: { permission: 'Pages.Tenant.Event.Reports.Sales' } },
            { path: 'revenue', component: RevenueComponent, data: { permission: 'Pages.Tenant.Event.Reports.Revenue' } },
            { path: 'promo-codes', component: PromoCodesComponent, data: { permission: 'Pages.Tenant.Event.Reports.PromoCodes' } },
            { path: 'geographic', component: GeographicComponent, data: { permission: 'Pages.Tenant.Event.Reports.Geographic' } },
            { path: 'demographics', component: DemographicsComponent, data: { permission: 'Pages.Tenant.Event.Reports.Demographics' } },
            { path: 'show-analysis', component: ShowAnalysisComponent, data: { permission: 'Pages.Tenant.Event.Reports.ShowAnalysis' } },
            { path: 'sms-activity', component: SmsActivityReportComponent, data: { permission: 'Pages.Tenant.Event.Reports.SmsActivity' } },
        ]),

        CommonModule,
        FormsModule,
        ReactiveFormsModule,

        AppCommonModule,
        UtilsModule,
        SubheaderModule,

        TooltipModule,
        BsDropdownModule,
        BsDatepickerModule,
        TableModule,

    ],
    declarations: [
        AdvancedReportsComponent,
        PowerBiWorkspaceComponent,
        PowerBiReportComponent,
        SalesComponent,
        RevenueComponent,
        GeographicComponent,
        DemographicsComponent,
        StatusComponent,
        PromoCodesComponent,
        ShowAnalysisComponent,
        SmsActivityReportComponent,
    ],
    exports: [RouterModule]
})
export class ReportsModule { }
