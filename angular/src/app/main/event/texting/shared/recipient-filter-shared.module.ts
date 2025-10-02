import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { ServiceProxyModule } from '@shared/service-proxies/service-proxy.module';

import { RecipientFilterComponent } from '../recipient-filter/recipient-filter.component';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        TooltipModule.forRoot(),
        AppCommonModule,
        UtilsModule,
        ServiceProxyModule
    ],
    declarations: [
        RecipientFilterComponent
    ],
    exports: [
        RecipientFilterComponent
    ]
})
export class RecipientFilterSharedModule { }
