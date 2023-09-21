import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AttendeeComponent } from './attendee.component';

import { AttendeeMainComponent } from './main/main.component';

@NgModule({
    imports: [
        RouterModule.forChild([
            {
                path: '',
                component: AttendeeComponent,
                children: [
                    {
                        path: '', component: AttendeeMainComponent
                    }
                ]
            }
        ])
    ],
    exports: [RouterModule]
})
export class AttendeeRoutingModule { }