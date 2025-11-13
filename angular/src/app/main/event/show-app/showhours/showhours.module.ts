import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { FileUploadModule } from 'ng2-file-upload';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { ServiceProxyModule } from '@shared/service-proxies/service-proxy.module';
import { SubheaderModule } from '@app/shared/common/sub-header/subheader.module';
import { ShowHoursComponent } from './showhours.component';
import { TimezoneModalModule } from '@app/main/event/shared/timezone-modal.module';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        RouterModule.forChild([
            {
                path: '',
                component: ShowHoursComponent,
            },
        ]),
        FileUploadModule,
        AppCommonModule,
        UtilsModule,
        ServiceProxyModule,
        SubheaderModule,
        TimezoneModalModule,
    ],
    declarations: [ShowHoursComponent],
})
export class ShowHoursModule {}