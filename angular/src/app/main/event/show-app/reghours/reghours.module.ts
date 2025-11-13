import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { RegHoursComponent } from './reghours.component';

@NgModule({
    imports: [
        CommonModule,
        RouterModule.forChild([
            {
                path: '',
                component: RegHoursComponent,
            },
        ]),
        AppCommonModule,
    ],
    declarations: [RegHoursComponent],
})
export class RegHoursModule {}