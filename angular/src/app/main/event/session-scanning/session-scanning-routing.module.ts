import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SessionScanningMainComponent } from './main.component';
import { ScannerSettingsComponent } from '@app/main/event/session-scanning/scanner-settings/scanner-settings.component';

@NgModule({
  imports: [
      RouterModule.forChild([
          {
              path: '',
              children: [
                  { path: '', redirectTo: 'sessions', pathMatch: 'full' },
                  { path: 'sessions', component: SessionScanningMainComponent, data: { permission: 'Pages.Tenant.Event.Settings.SessionScanning' } },
                  { path: 'scanner-settings', component: ScannerSettingsComponent, data: { permission: 'Pages.Tenant.Event.Settings.SessionScanning.ConfigureScanningApp' } },
              ]
          }
      ])
  ],
  exports: [RouterModule]
})
export class SessionScanningRoutingModule { }
