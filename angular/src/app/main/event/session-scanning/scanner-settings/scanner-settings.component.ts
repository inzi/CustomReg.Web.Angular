import { Component, OnInit, Injector } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { SessionScanningServiceProxy } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { appModuleAnimation } from '@shared/animations/routerTransition';

@Component({
  selector: 'app-scanner-settings',
  templateUrl: './scanner-settings.component.html',
  styleUrls: ['./scanner-settings.component.css'],
  animations: [appModuleAnimation()]
})
export class ScannerSettingsComponent extends AppComponentBase implements OnInit {

  loading = false;

  appUrl: string;
  devicePassword: string;

  constructor(
    private _sessionService: SessionScanningServiceProxy,
    injector: Injector
  ) {
    super(injector);
  }

  ngOnInit() {
    this.getSessionAppConfig();
  }

  getSessionAppConfig() {
    this.loading = true;
    this._sessionService.getDeviceConfig(this.event.id)
      .pipe(finalize(() => this.loading = false))
      .subscribe(result => {
        this.appUrl = result.appUrl;
        this.devicePassword = result.devicePassword;
      });
  }

  setPassword() {
    this.loading = true;
    this._sessionService.updateDeviceConfig(this.event.id, this.devicePassword)
      .pipe(finalize(() => this.loading = false))
      .subscribe(result => {
        this.notify.success(this.l('SavedSuccessfully'));
      });
  }
}
