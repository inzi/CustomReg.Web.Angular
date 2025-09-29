import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { WjGridFilterModule } from '@grapecity/wijmo.angular2.grid.filter';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { SubheaderModule } from '@app/shared/common/sub-header/subheader.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { ServiceProxyModule } from '@shared/service-proxies/service-proxy.module';
import { ZoneServiceProxy } from '@shared/service-proxies/service-proxies';

import { EntranceReportComponent } from './entrance-report.component';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        RouterModule.forChild([
            {
                path: '',
                component: EntranceReportComponent,
                data: { permission: 'Pages.Tenant.Event.TrafficScanning.Entrance' }
            }
        ]),
        WjGridModule,
        WjGridFilterModule,
        AppCommonModule,
        SubheaderModule,
        UtilsModule,
        ServiceProxyModule
    ],
    declarations: [EntranceReportComponent],
    providers: [ZoneServiceProxy]
})
export class EntranceModule { } 