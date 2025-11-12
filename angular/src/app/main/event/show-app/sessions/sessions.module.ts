import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { ModalModule } from 'ngx-bootstrap/modal';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { SessionsComponent } from './sessions.component';
import { TimezoneModalModule } from '@app/main/event/shared/timezone-modal.module';
import { SubheaderModule } from '@app/shared/common/sub-header/subheader.module';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        RouterModule.forChild([
            {
                path: '',
                component: SessionsComponent,
                data: { permission: 'Pages.Tenant.Event.ShowApp' },
            },
        ]),
        TooltipModule,
        ModalModule.forRoot(),
        AppCommonModule,
        UtilsModule,
        TimezoneModalModule,
        SubheaderModule,
    ],
    declarations: [
        SessionsComponent,
    ],
})
export class SessionsModule {}