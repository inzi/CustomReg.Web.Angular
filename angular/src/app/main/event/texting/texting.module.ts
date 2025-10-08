import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { SubheaderModule } from '@app/shared/common/sub-header/subheader.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { ServiceProxyModule } from '@shared/service-proxies/service-proxy.module';
import { ModalModule } from 'ngx-bootstrap/modal';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { TimepickerModule } from 'ngx-bootstrap/timepicker';
import { TooltipModule } from 'ngx-bootstrap/tooltip';

import { TextingComponent } from './texting.component';
import { TimezoneModalComponent } from './timezone-modal/timezone-modal.component';
import { RecipientFilterSharedModule } from './shared/recipient-filter-shared.module';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        RouterModule.forChild([
            {
                path: '',
                component: TextingComponent,
                data: { permission: 'Pages.Tenant.Event.Texting' }
            }
        ]),
        AppCommonModule,
        SubheaderModule,
        UtilsModule,
        ServiceProxyModule,
        ModalModule.forRoot(),
        BsDatepickerModule.forRoot(),
        TimepickerModule.forRoot(),
        TooltipModule.forRoot(),
        RecipientFilterSharedModule
    ],
    declarations: [
        TextingComponent,
        TimezoneModalComponent
    ]
})
export class TextingModule { }
