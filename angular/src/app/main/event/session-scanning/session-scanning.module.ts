import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { UtilsModule } from '@shared/utils/utils.module';

import { SessionScanningRoutingModule } from '@app/main/event/session-scanning/session-scanning-routing.module';

import { WjCoreModule } from '@grapecity/wijmo.angular2.core';
import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { WjGridFilterModule } from '@grapecity/wijmo.angular2.grid.filter';

import { SessionScanningMainComponent } from '@app/main/event/session-scanning/main.component';
import { SessionsComponent } from '@app/main/event/session-scanning/sessions/sessions.component';
import { CreateOrEditSessionModalComponent } from '@app/main/event/session-scanning/sessions/create-or-edit-session-modal.component';
import { SessionSettingsComponent } from '@app/main/event/session-scanning/session-settings/session-settings.component';
import { SessionRosterComponent } from '@app/main/event/session-scanning/session-roster/session-roster.component';
import { ScannerSettingsComponent } from './scanner-settings/scanner-settings.component';
import { ModalModule } from 'ngx-bootstrap/modal';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,

    AppCommonModule,
    UtilsModule,
    ModalModule,

    WjCoreModule,
    WjGridModule,
    WjGridFilterModule,

    SessionScanningRoutingModule,
  ],
  declarations: [
    SessionScanningMainComponent,
    SessionsComponent,
    CreateOrEditSessionModalComponent,
    SessionSettingsComponent,
    SessionRosterComponent,
    ScannerSettingsComponent,
]
})
export class SessionScanningModule { }
