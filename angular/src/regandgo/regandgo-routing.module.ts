import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { RegAndGoComponent } from './regandgo.component';

import { RegAndGoMainComponent } from './main/main.component';

@NgModule({
    imports: [
        RouterModule.forChild([
            {
                path: '',
                component: RegAndGoComponent,
                children: [
                    {
                        path: '', component: RegAndGoMainComponent
                    }
                ]
            }
        ])
    ],
    exports: [RouterModule]
})
export class RegAndGoComponentRoutingModule { }
