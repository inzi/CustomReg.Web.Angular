import { NgModule } from '@angular/core';
import * as ngCommon from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpClientJsonpModule } from '@angular/common/http';

import { ModalModule, TooltipModule, ProgressbarModule, ButtonsModule, PopoverModule } from 'ngx-bootstrap';
import { FileUploadModule } from '@node_modules/ng2-file-upload';

import { AbpModule } from '@abp/abp.module';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { ServiceProxyModule } from '@shared/service-proxies/service-proxy.module';

import { PaymentRoutingModule } from './payment-routing.module';
import { PaymentComponent } from './payment.component';
import { PaymentMainComponent } from './main/main.component';

import { FormRendererModule } from '@app/shared/formrenderer';
import { ClipboardModule } from 'ngx-clipboard';
import { PaymentNavComponent } from './main/payment-nav/payment-nav.component';

@NgModule({
    declarations: [PaymentComponent, PaymentMainComponent, PaymentNavComponent],
    imports: [
        ngCommon.CommonModule,
        FormsModule,
        HttpClientModule,
        HttpClientJsonpModule,

        ModalModule.forRoot(),
        TooltipModule.forRoot(),
        ProgressbarModule.forRoot(),
        ButtonsModule.forRoot(),
        PopoverModule.forRoot(),
        FileUploadModule,
        ClipboardModule,

        AbpModule,
        AppCommonModule,
        UtilsModule,
        ServiceProxyModule,

        FormRendererModule,

        PaymentRoutingModule,
    ],
    providers: [],
    exports: [],
})
export class PaymentModule {}
