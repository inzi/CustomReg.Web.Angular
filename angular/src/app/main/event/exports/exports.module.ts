import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ModalModule, TabsModule, TooltipModule, ButtonsModule, BsDropdownModule } from 'ngx-bootstrap';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { UtilsModule } from '@shared/utils/utils.module';

import { WjGridModule } from 'wijmo/wijmo.angular2.grid';
import { WjGridFilterModule } from 'wijmo/wijmo.angular2.grid.filter';

import { ExportsRoutingModule } from './exports-routing.module';

import { SelectionExportComponent } from './selection-export/selection-export.component';
import { FullExportComponent } from './full-export/full-export.component';
import { CancellationsComponent } from './cancellations/cancellations.component';
import { AbandonmentsComponent } from './abandonments/abandonments.component';
import { RevenueExportComponent } from './revenue-export/revenue-export.component';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ModalModule,
        AppCommonModule,
        UtilsModule,

        TabsModule,
        TooltipModule,
        ButtonsModule,
        BsDropdownModule,

        WjGridModule,
        WjGridFilterModule,

        ExportsRoutingModule,
    ],
    declarations: [
        SelectionExportComponent,
        FullExportComponent,
        CancellationsComponent,
        AbandonmentsComponent,
        RevenueExportComponent
    ]
})
export class ExportsModule { }
