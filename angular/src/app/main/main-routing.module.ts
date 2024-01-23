import { NgModule, inject } from '@angular/core';
import { RouterModule } from '@angular/router';

import { EventsComponent } from './events/events.component';
import { EventResolver } from './event/event-resolver';
import { CanDeactivateEvent } from './event/CanDeactivateEvent';

@NgModule({
    imports: [
        RouterModule.forChild([
            {
                path: '',
                children: [
                    {
                        path: 'dashboard',
                        loadChildren: () => import('./dashboard/dashboard.module').then((m) => m.DashboardModule),
                        data: { permission: 'Pages.Tenant.Dashboard' },
                    },
                    { path: 'events', component: EventsComponent, data: { permission: 'Pages.Tenant.Events' } },
                    {
                        path: 'event/:eventId',
                        loadChildren: () => import('./event/event.module').then(m => m.EventModule), //Lazy load
                        data: { preload: true },
                        resolve: {
                             event: EventResolver
                        },
                        // resolve: {'event': () => inject(EventResolver).doResolve( route.root.firstChild.snapshot.data.title.paramMap.get('eventId'))},
                        canDeactivate: [CanDeactivateEvent]
                    },
                    //{ path: '', redirectTo: 'dashboard', pathMatch: 'full' },
                    //{ path: '**', redirectTo: 'dashboard' },
                ],
            },
        ]),
    ],
    exports: [RouterModule],
})
export class MainRoutingModule {}
