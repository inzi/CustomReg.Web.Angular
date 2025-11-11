import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { SessionsComponent } from './sessions.component';

@NgModule({
    imports: [
        CommonModule,
        RouterModule.forChild([
            {
                path: '',
                component: SessionsComponent,
            },
        ]),
        AppCommonModule,
    ],
    declarations: [SessionsComponent],
})
export class SessionsModule {}

