import { NgModule } from '@angular/core';
import * as ngCommon from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule, HttpClientJsonpModule } from '@angular/common/http';

import { ButtonsModule } from 'ngx-bootstrap/buttons';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { ModalModule } from 'ngx-bootstrap/modal';
import { AbpModule } from 'abp-ng2-module';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { ServiceProxyModule } from '@shared/service-proxies/service-proxy.module';
import { OnsiteRoutingModule } from './onsite-routing.module';
import { OnsiteComponent } from './onsite.component';
import { OnsiteMainComponent } from './main/main.component';


@NgModule({
    declarations: [
        OnsiteComponent,
        OnsiteMainComponent,

    ],
    imports: [
        ngCommon.CommonModule,
        FormsModule,
        ReactiveFormsModule,
        HttpClientModule,
        HttpClientJsonpModule,

        ModalModule.forRoot(),
        TooltipModule.forRoot(),
        ButtonsModule.forRoot(),

        AbpModule,
        AppCommonModule,
        UtilsModule,
        ServiceProxyModule,

        OnsiteRoutingModule
    ],
    providers: [
    ],
    exports: [
    ]
})
export class OnsiteModule { }
