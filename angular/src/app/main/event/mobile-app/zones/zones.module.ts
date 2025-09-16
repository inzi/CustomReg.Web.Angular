import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { ZonesComponent } from './zones.component';
import { RouterModule } from '@angular/router';
import { ZoneServiceProxy } from '@shared/service-proxies/service-proxies';

@NgModule({
    declarations: [
        ZonesComponent
    ],
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        AppCommonModule,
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