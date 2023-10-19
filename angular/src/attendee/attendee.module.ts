import { NgModule } from '@angular/core';
import * as ngCommon from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpClientJsonpModule } from '@angular/common/http';

import { ModalModule } from "ngx-bootstrap/modal";
import { TooltipModule } from "ngx-bootstrap/tooltip";
import { PopoverModule } from "ngx-bootstrap/popover";
import { ButtonsModule } from "ngx-bootstrap/buttons";
import { ProgressbarModule } from "ngx-bootstrap/progressbar";


import { FileUploadModule } from '@node_modules/ng2-file-upload';

// import { AbpModule } from '@abp/abp.module';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { ServiceProxyModule } from '@shared/service-proxies/service-proxy.module';


import { AttendeeRoutingModule } from './attendee-routing.module';
import { AttendeeComponent } from './attendee.component';
import { AttendeeMainComponent } from './main/main.component';

import { FormRendererModule } from '@app/shared/formrenderer';
import { BasicDetailsComponent } from './main/basic-details/basic-details.component';
import { DocumentsComponent } from './main/documents/documents.component';
import { EditProductsComponent } from './main/edit-products/edit-products.component';
import { ClipboardModule } from 'ngx-clipboard';


@NgModule({
    declarations: [
        AttendeeComponent,
        AttendeeMainComponent,
        BasicDetailsComponent,
        DocumentsComponent,
        EditProductsComponent,
    ],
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

        // AbpModule,
        AppCommonModule,
        UtilsModule,
        ServiceProxyModule,

        FormRendererModule,

        AttendeeRoutingModule
    ],
    providers: [
    ],
    exports: [
    ]
})
export class AttendeeModule { }
