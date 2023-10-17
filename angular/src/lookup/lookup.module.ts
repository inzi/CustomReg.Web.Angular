import { NgModule, APP_INITIALIZER } from '@angular/core';
import * as ngCommon from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule, HttpClientJsonpModule } from '@angular/common/http';

// import { AbpModule } from '@abp/abp.module';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { ServiceProxyModule } from '@shared/service-proxies/service-proxy.module';

import { LookupRoutingModule } from './lookup-routing.module';
import { LookupComponent } from './lookup.component';
import { LookupByPromoCodeComponent } from './lookup-by-promo-code/lookup-by-promo-code.component';


@NgModule({
    declarations: [
        LookupComponent,
        LookupByPromoCodeComponent,
    ],
    imports: [
        ngCommon.CommonModule,
        FormsModule,
        ReactiveFormsModule,
        HttpClientModule,
        HttpClientJsonpModule,

        // AbpModule,
        AppCommonModule,
        UtilsModule,
        ServiceProxyModule,

        LookupRoutingModule,
    ],
    providers: [
    ],
    exports: [
    ]
})
export class LookupModule { }
