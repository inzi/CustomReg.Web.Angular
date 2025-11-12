import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { ShowHoursComponent } from './showhours.component';

@NgModule({
    imports: [
        CommonModule,
        RouterModule.forChild([
            {
                path: '',
                component: ShowHoursComponent,
            },
        ]),
        AppCommonModule,
    ],
    declarations: [ShowHoursComponent],
})
export class ShowHoursModule {}

