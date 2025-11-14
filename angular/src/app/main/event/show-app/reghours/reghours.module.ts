import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { RegHoursComponent } from './reghours.component';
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
                component: RegHoursComponent,
                data: { permission: 'Pages.Tenant.Event.ShowApp' },
            },
        ]),
        AppCommonModule,
        UtilsModule,
        TimezoneModalModule,
        SubheaderModule,
    ],
    declarations: [RegHoursComponent],
})
export class RegHoursModule {}
