import { NgModule, APP_INITIALIZER } from '@angular/core';
import * as ngCommon from '@angular/common';

import { CollapseModule } from 'ngx-bootstrap/collapse';
import { ModalModule } from "ngx-bootstrap/modal";
import { TooltipModule } from "ngx-bootstrap/tooltip";

import { CommonModule } from '@angular/common';
import { UtilsModule } from '@shared/utils/utils.module';

import { EmailLogsComponent } from './email-logs/email-logs.component';
import { EmailViewerModalComponent } from './email-viewer-modal/email-viewer-modal.component';


@NgModule({
    imports: [
        ngCommon.CommonModule,

        ModalModule,
        CollapseModule,
        TooltipModule,

        CommonModule,
        UtilsModule
    ],
    declarations: [
        EmailLogsComponent,
        EmailViewerModalComponent
    ],
    exports: [
        EmailLogsComponent,
        EmailViewerModalComponent
    ]
})
export class EmailsModule { }
