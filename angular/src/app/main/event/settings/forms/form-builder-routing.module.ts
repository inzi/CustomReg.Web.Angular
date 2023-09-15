import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Route } from '@angular/router';

import { FormManagerComponent } from './form-manager.component';
import { FormDesignerComponent } from './form-designer/form-designer.component';
import { FormBuilderComponent } from './form-builder/form-builder.component';
import { FormPreviewComponent } from './form-preview/form-preview.component';
import { PendingChangesGuard } from '@app/shared/common/pending-changes-guard';

@NgModule({
    imports: [
        RouterModule.forChild([
            {
                path: '',
                children: [
                    { path: '', redirectTo: 'manage', pathMatch: 'full' },
                    {
                        path: 'manage', component: FormManagerComponent,
                        data: {
                            permission: 'Pages.Tenant.Event.Settings.FormManagement',
                        }
                    },
                    {
                        path: 'design/:id', component: FormDesignerComponent,
                        data: {
                            permission: 'Pages.Tenant.Event.Settings.FormManagement.Design',
                        }
                    },
                    {
                        path: 'build/:id', component: FormBuilderComponent,
                        data: {
                            permission: 'Pages.Tenant.Event.Settings.FormManagement.Build',
                        },
                        canDeactivate: [PendingChangesGuard]
                    },
                    {
                        path: 'preview/:id', component: FormPreviewComponent,
                        data: {
                            permission: 'Pages.Tenant.Event.Settings.FormManagement.Preview',
                        }
                    }
                ]
            }
        ])
    ],
    exports: [RouterModule]
})
export class FormBuilderRoutingModule { }
