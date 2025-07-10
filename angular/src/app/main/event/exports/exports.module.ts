import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonsModule } from "ngx-bootstrap/buttons";
import { ModalModule } from "ngx-bootstrap/modal";
import { TabsModule } from "ngx-bootstrap/tabs";
import { TooltipModule } from "ngx-bootstrap/tooltip";
import { BsDropdownModule } from "ngx-bootstrap/dropdown";
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { SubheaderModule } from '@app/shared/common/sub-header/subheader.module';

import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { WjGridFilterModule } from '@grapecity/wijmo.angular2.grid.filter';

import { ExportsRoutingModule } from './exports-routing.module';

import { SelectionExportComponent } from './selection-export/selection-export.component';
import { FullExportComponent } from './full-export/full-export.component';
import { CancellationsComponent } from './cancellations/cancellations.component';
import { AbandonmentsComponent } from './abandonments/abandonments.component';
import { RevenueExportComponent } from './revenue-export/revenue-export.component';
import { ResumeRegistrantModalComponent } from './resume-registration-modal/resume-registrant-modal.component';

import { FormRendererModule } from '@app/shared/formrenderer';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ModalModule,
        AppCommonModule,
        UtilsModule,
        SubheaderModule,

        TabsModule,
        TooltipModule,
        ButtonsModule,
        BsDropdownModule,

        WjGridModule,
        WjGridFilterModule,

        ExportsRoutingModule,
	FormRendererModule
    ],
    declarations: [
        SelectionExportComponent,
        FullExportComponent,
        CancellationsComponent,
        AbandonmentsComponent,
        RevenueExportComponent,
	ResumeRegistrantModalComponent
    ]
})
export class ExportsModule { }
