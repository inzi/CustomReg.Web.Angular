import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

@NgModule({
    imports: [
        RouterModule.forChild([
            {
                path: '',
                children: [
                    { path: '', redirectTo: 'zones', pathMatch: 'full' },
                    {
                        path: 'zones',
                        loadChildren: () => import('./zones/zones.module').then(m => m.ZonesModule),
                        data: { preload: true, permission: 'Pages.Tenant.Event.TrafficScanning.Zones' }
                    },
                    {
                        path: 'traffic',
                        loadChildren: () => import('./traffic/traffic.module').then(m => m.TrafficModule),
                        data: { preload: true, permission: 'Pages.Tenant.Event.TrafficScanning.Traffic' }
                    },
                    {
                        path: 'entrance',
                        loadChildren: () => import('./entrance/entrance.module').then(m => m.EntranceModule),
                        data: { preload: true, permission: 'Pages.Tenant.Event.TrafficScanning.Entrance' }
                    },
                    {
                        path: 'content',
                        loadChildren: () => import('./session/session.module').then(m => m.SessionModule),
                        data: { preload: true, permission: 'Pages.Tenant.Event.TrafficScanning.Session' }
                    },
                ],
            },
        ]),
    ],
    exports: [RouterModule],
})
export class TrafficScanningToolsRoutingModule {}
