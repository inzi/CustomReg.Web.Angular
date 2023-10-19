import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { EventsComponent } from './events/events.component';
import { EventResolver } from './event/event-resolver';
import { CanDeactivateEvent } from './event/CanDeactivateEvent';

@NgModule({
    imports: [
        RouterModule.forChild([
            {
                path: '',
                children: [
                    { path: 'dashboard', component: DashboardComponent, },
                    { path: 'events', component: EventsComponent, data: { permission: 'Pages.Tenant.Events' } },
                    {
                        path: 'event/:eventId',
                        loadChildren: () => import('./event/event.module').then(m => m.EventModule), //Lazy load
                        data: { preload: true },
                        resolve: {
                            event: EventResolver
                        },
                        canDeactivate: [CanDeactivateEvent]
                    },
                ]
            }
        ])
    ],
    exports: [
        RouterModule
    ]
})
export class MainRoutingModule { }
