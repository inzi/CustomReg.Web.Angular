import { NgModule } from '@angular/core';
import * as ngCommon from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule, HttpClientJsonpModule } from '@angular/common/http';

import { ModalModule, TooltipModule, ButtonsModule } from 'ngx-bootstrap';

import { AbpModule } from '@abp/abp.module';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { ServiceProxyModule } from '@shared/service-proxies/service-proxy.module';

import { RegAndGoComponentRoutingModule } from './regandgo-routing.module';
import { RegAndGoComponent } from './regandgo.component';
import { RegAndGoMainComponent } from './main/main.component';


@NgModule({
    declarations: [
        RegAndGoComponent,
        RegAndGoMainComponent,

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

        RegAndGoComponentRoutingModule
    ],
    providers: [
    ],
    exports: [
    ]
})
export class RegAndGoModule { }
