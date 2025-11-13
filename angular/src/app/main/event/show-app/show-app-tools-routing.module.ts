import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

@NgModule({
    imports: [
        RouterModule.forChild([
            {
                path: '',
                children: [
                    { path: '', redirectTo: 'settings', pathMatch: 'full' },
                    {
                        path: 'settings',
                        loadChildren: () => import('./settings/settings.module').then((m) => m.SettingsModule),
                        data: { permission: 'Pages.Tenant.Event.ShowApp' },
                    },
                    {
                        path: 'sessions',
                        loadChildren: () => import('./sessions/sessions.module').then((m) => m.SessionsModule),
                        data: { permission: 'Pages.Tenant.Event.ShowApp' },
                    },
                    {
                        path: 'showhours',
                        loadChildren: () => import('./showhours/showhours.module').then((m) => m.ShowHoursModule),
                        data: { permission: 'Pages.Tenant.Event.ShowApp' },
                    },
                    {
                        path: 'reghours',
                        loadChildren: () => import('./reghours/reghours.module').then((m) => m.RegHoursModule),
                        data: { permission: 'Pages.Tenant.Event.ShowApp' },
                    },
                ],
            },
        ]),
    ],
    exports: [RouterModule],
})
export class ShowAppToolsRoutingModule {}
