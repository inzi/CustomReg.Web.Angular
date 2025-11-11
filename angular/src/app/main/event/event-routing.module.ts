import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { EventDashboardComponent } from './event-dashboard/event-dashboard.component';
import { AttendeesComponent } from './attendees/attendees.component';
import { ExhibitorsComponent } from './exhibitors/exhibitors.component';
import { MarketingComponent } from './marketing/marketing.component';
import { AttendeeGroupsComponent } from './attendees/attendee-groups/attendee-groups.component';


@NgModule({
    imports: [
        RouterModule.forChild([
            {
                path: '',
                children: [
                    { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
                    { path: 'dashboard', component: EventDashboardComponent, data: { permission: 'Pages.Tenant.Event.Dashboard' } },
                    { path: 'attendees/:registrantId', component: AttendeesComponent, data: { permission: 'Pages.Tenant.Event.Attendees' } },
                    { path: 'attendees', component: AttendeesComponent, data: { permission: 'Pages.Tenant.Event.Attendees' } },
                    { path: 'attendee-groups/:groupId', component: AttendeeGroupsComponent, data: { permission: 'Pages.Tenant.Event.AttendeeGroups' } },
                    { path: 'attendee-groups', component: AttendeeGroupsComponent, data: { permission: 'Pages.Tenant.Event.AttendeeGroups' } },
                    { path: 'exhibitors/:exhibitingCompanyId', component: ExhibitorsComponent, data: { permission: 'Pages.Tenant.Event.Exhibitors' } },
                    { path: 'exhibitors', component: ExhibitorsComponent, data: { permission: 'Pages.Tenant.Event.Exhibitors' } },
                    {
                        path: 'reports',
                        loadChildren: () => import('./reports/reports.module').then(m => m.ReportsModule), //Lazy load
                        data: { preload: true, permission: 'Pages.Tenant.Event.Reports' }
                    },
                    {
                        path: 'exports',
                        loadChildren: () => import('./exports/exports.module').then(m => m.ExportsModule), //Lazy load
                        data: { preload: true, permission: 'Pages.Tenant.Event.Exports' }
                    },
                    { path: 'marketing', component: MarketingComponent, data: { permission: 'Pages.Tenant.Event.Marketing' } },
                    {
                        path: 'traffic-scanning/zones',
                        loadChildren: () => import('./traffic-scanning/zones/zones.module').then(m => m.ZonesModule),
                        data: { preload: true, permission: 'Pages.Tenant.Event.TrafficScanning.Zones' }
                    },
                    {
                        path: 'traffic-scanning/traffic',
                        loadChildren: () => import('./traffic-scanning/traffic/traffic.module').then(m => m.TrafficModule),
                        data: { preload: true, permission: 'Pages.Tenant.Event.TrafficScanning.Traffic' }
                    },
                    {
                        path: 'traffic-scanning/entrance',
                        loadChildren: () => import('./traffic-scanning/entrance/entrance.module').then(m => m.EntranceModule),
                        data: { preload: true, permission: 'Pages.Tenant.Event.TrafficScanning.Entrance' }
                    },
                    {
                        path: 'traffic-scanning/content',
                        loadChildren: () => import('./traffic-scanning/session/session.module').then(m => m.SessionModule),
                        data: { preload: true, permission: 'Pages.Tenant.Event.TrafficScanning.Session' }
                    },
                    {
                        path: 'show-app/settings',
                        loadChildren: () => import('./show-app/settings/settings.module').then(m => m.SettingsModule),
                        data: { preload: true }
                    },
                    {
                        path: 'show-app/sessions',
                        loadChildren: () => import('./show-app/sessions/sessions.module').then(m => m.SessionsModule),
                        data: { preload: true }
                    },
                    {
                        path: 'texting',
                        loadChildren: () => import('./texting/texting.module').then(m => m.TextingModule),
                        data: { preload: true, permission: 'Pages.Tenant.Event.Texting' }
                    },
                    {
                        path: 'settings',
                        loadChildren: () => import('./settings/settings.module').then(m => m.SettingsModule),
                        data: { preload: true, permission: 'Pages.Tenant.Event.Settings' }
                    },
                    {
                        path: 'session-scanning',
                        loadChildren: () => import('./session-scanning/session-scanning.module').then(m => m.SessionScanningModule),
                        data: { preload: false, permission: 'Pages.Tenant.Event.Settings.SessionScanning' }
                    }
                ]
            }
        ])
    ],
    exports: [RouterModule]
})
export class EventRoutingModule { }
