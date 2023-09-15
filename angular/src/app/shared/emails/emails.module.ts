import { NgModule, APP_INITIALIZER } from '@angular/core';
import * as ngCommon from '@angular/common';

import { ModalModule, CollapseModule, TooltipModule } from 'ngx-bootstrap';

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
