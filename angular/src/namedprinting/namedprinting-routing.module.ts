import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { NamedPrintingComponent } from './namedprinting.component';

import { NamedPrintingMainComponent } from './main/main.component';

@NgModule({
    imports: [
        RouterModule.forChild([
            {
                path: '',
                component: NamedPrintingComponent,
                children: [
                    {
                        path: '', component: NamedPrintingMainComponent
                    }
                ]
            }
        ])
    ],
    exports: [RouterModule]
})
export class NamedPrintingRoutingModule { }
