import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { CopyEventComponent } from './copy-event.component';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { SubheaderModule } from '@app/shared/common/sub-header/subheader.module';

const routes: Routes = [
    {
        path: '',
        component: CopyEventComponent,
    },
];

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        AppSharedModule,
        SubheaderModule,
        RouterModule.forChild(routes),
    ],
    declarations: [CopyEventComponent],
})
export class CopyEventModule {}
