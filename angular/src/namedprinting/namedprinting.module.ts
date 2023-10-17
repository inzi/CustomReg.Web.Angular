import { NgModule } from '@angular/core';
import * as ngCommon from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule, HttpClientJsonpModule } from '@angular/common/http';
import { ModalModule } from "ngx-bootstrap/modal";
import { TooltipModule } from "ngx-bootstrap/tooltip";
import { ButtonsModule } from "ngx-bootstrap/buttons";

// import { AbpModule } from '@abp/abp.module';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { ServiceProxyModule } from '@shared/service-proxies/service-proxy.module';


import { NamedPrintingRoutingModule } from './namedprinting-routing.module';
import { NamedPrintingComponent } from './namedprinting.component';

// import { NamedPrinterComponent } from '../app/shared/common/namedprinter/namedprinter.component';
import { NamedPrintingMainComponent } from './main/main.component';
//import { NamedPrinterService } from '@app/shared/common/namedprinter/namedprinter.service';

@NgModule({
    declarations: [
        NamedPrintingComponent,
        NamedPrintingMainComponent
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

        // AbpModule,
        AppCommonModule,
        UtilsModule,
        ServiceProxyModule,

        NamedPrintingRoutingModule,
    ],
    providers: [
    ],
    exports: [
    ]
})
export class NamedPrintingModule { }
