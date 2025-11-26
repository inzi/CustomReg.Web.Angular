import { NgModule, APP_INITIALIZER } from '@angular/core';
import * as ngCommon from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpClientJsonpModule } from '@angular/common/http';
import { ModalModule } from "ngx-bootstrap/modal";
import { TooltipModule } from "ngx-bootstrap/tooltip";
import { TabsModule } from "ngx-bootstrap/tabs";
import { ButtonsModule } from "ngx-bootstrap/buttons";
import { ProgressbarModule } from "ngx-bootstrap/progressbar";

import { FileUploadModule } from '@node_modules/ng2-file-upload';

import { TableModule } from 'primeng/table';
// import { MultiSelectModule } from 'primeng/primeng';

// import { AbpModule } from '@abp/abp.module';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { ServiceProxyModule } from '@shared/service-proxies/service-proxy.module';

import { ExhibitorRoutingModule } from './exhibitor-routing.module';
import { ExhibitorComponent } from './exhibitor.component';
import { ExhibitorMainComponent } from './main/main.component';

import { ExhibitorLoginComponent } from './exhibitor-login/exhibitor-login.component';

import { ExhibitingCompanyMembersComponent } from './exhibiting-company-members/exhibiting-company-members.component';
import { AddExhibitorModalComponent } from './add-exhibitor-modal/add-exhibitor-modal.component';

import { ExhibitingCompanyDetailsComponent } from './exhibiting-company-details/exhibiting-company-details.component';
import { EditExhibitingCompanyModalComponent } from './edit-exhibiting-company-modal/edit-exhibiting-company-modal.component';
import { ShowAppExhibitorComponent } from './show-app-exhibitor/show-app-exhibitor.component';
import { ShowAppExhibitorDetailsComponent } from './show-app-exhibitor-details/show-app-exhibitor-details.component';
import { EditShowAppModalComponent } from './edit-show-app-modal/edit-show-app-modal.component';
import { FormRendererModule } from '@app/shared/formrenderer';
import { EmailsModule } from '@app/shared/emails/emails.module';
import { MultiSelectModule } from 'primeng/multiselect';


@NgModule({
    declarations: [
        ExhibitorComponent,
        ExhibitorMainComponent,

        ExhibitorLoginComponent,

        ExhibitingCompanyMembersComponent,
        AddExhibitorModalComponent,

        ExhibitingCompanyDetailsComponent,
        EditExhibitingCompanyModalComponent,
        ShowAppExhibitorComponent,
        ShowAppExhibitorDetailsComponent,
        EditShowAppModalComponent
    ],
    imports: [
        ngCommon.CommonModule,
        FormsModule,
        HttpClientModule,
        HttpClientJsonpModule,

        ModalModule.forRoot(),
        TabsModule.forRoot(),
        TooltipModule.forRoot(),
        ProgressbarModule.forRoot(),
        ButtonsModule.forRoot(),
        FileUploadModule,
        TableModule,
        MultiSelectModule,

        // AbpModule,
        AppCommonModule,
        UtilsModule,
        ServiceProxyModule,

        EmailsModule,
        FormRendererModule,

        ExhibitorRoutingModule
    ],
    providers: [
    ],
    exports: [
        ExhibitingCompanyMembersComponent,
        AddExhibitorModalComponent,

        ExhibitingCompanyDetailsComponent,
        EditExhibitingCompanyModalComponent,
        ShowAppExhibitorComponent,
        ShowAppExhibitorDetailsComponent,
        EditShowAppModalComponent
    ]
})
export class ExhibitorModule { }
