import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { FullExportComponent } from './full-export/full-export.component';
import { SelectionExportComponent } from './selection-export/selection-export.component';
import { AbandonmentsComponent } from '@app/main/event/exports/abandonments/abandonments.component';
import { RevenueExportComponent } from './revenue-export/revenue-export.component';
import { CancellationsComponent } from './cancellations/cancellations.component';

@NgModule({
    imports: [
        RouterModule.forChild([
            {
                path: '',
                children: [
                    { path: '', redirectTo: 'selection', pathMatch: 'full' },
                    { path: 'selection', component: SelectionExportComponent, data: { permission: 'Pages.Tenant.Event.Exports' } },
                    { path: 'full', component: FullExportComponent, data: { permission: 'Pages.Tenant.Event.Exports.Full' } },
                    { path: 'revenue', component: RevenueExportComponent, data: { permission: 'Pages.Tenant.Event.Exports.Revenue' } },
                    { path: 'cancellations', component: CancellationsComponent, data: { permission: 'Pages.Tenant.Event.Exports.Cancellations' } },
                    { path: 'abandonments', component: AbandonmentsComponent, data: { permission: 'Pages.Tenant.Event.Exports.Abandonments' } },
                ]
            }
        ])
    ],
    exports: [RouterModule]
})
export class ExportsRoutingModule { }
