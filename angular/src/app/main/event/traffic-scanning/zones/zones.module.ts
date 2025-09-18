import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { SubheaderModule } from '@app/shared/common/sub-header/subheader.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { ZonesComponent } from './zones.component';
import { RouterModule } from '@angular/router';
import { ZoneServiceProxy } from '@shared/service-proxies/service-proxies';
import { TooltipModule } from 'ngx-bootstrap/tooltip';

@NgModule({
    declarations: [
        ZonesComponent
    ],
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        AppCommonModule,
        SubheaderModule,
        UtilsModule,
        TooltipModule,
        RouterModule.forChild([
            {
                path: '',
                component: ZonesComponent
            }
        ])
    ],
    providers: [
        ZoneServiceProxy
    ]
})
export class ZonesModule { } 