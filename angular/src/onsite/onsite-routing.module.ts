import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { OnsiteComponent } from './onsite.component';

import { OnsiteMainComponent } from './main/main.component';

@NgModule({
    imports: [
        RouterModule.forChild([
            {
                path: '',
                component: OnsiteComponent,
                children: [
                    {
                        path: '', component: OnsiteMainComponent
                    }
                ]
            }
        ])
    ],
    exports: [RouterModule]
})
export class OnsiteRoutingModule { }
