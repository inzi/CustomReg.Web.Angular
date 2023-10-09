import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CopyEventComponent } from './copy-event/copy-event.component';

const routes: Routes = [
    {
        path: '',
        component: CopyEventComponent,
        pathMatch: 'full',
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class EventsRoutingModule {}
