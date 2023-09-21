import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ExhibitorComponent } from './exhibitor.component';

import { ExhibitorMainComponent } from './main/main.component';
import { ExhibitorLoginComponent } from './exhibitor-login/exhibitor-login.component';

@NgModule({
    imports: [
        RouterModule.forChild([
            {
                path: '',
                component: ExhibitorComponent,
                children: [
                    {
                        path: ':exhibitingCompanyId', component: ExhibitorMainComponent,
                    },
                    {
                        path: '', component: ExhibitorLoginComponent,
                    }
                ]
            }
        ])
    ],
    exports: [RouterModule]
})
export class ExhibitorRoutingModule { }
