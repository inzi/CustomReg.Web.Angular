import { Component, OnInit, OnChanges, Injector, Input } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { SessionScanningServiceProxy, SessionScanningConfigDto, SessionDto } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-session-settings',
  templateUrl: './session-settings.component.html',
  styleUrls: ['./session-settings.component.css']
})
export class SessionSettingsComponent extends AppComponentBase implements OnChanges {

  @Input() session: SessionDto;

  loading = false;

  config: SessionScanningConfigDto;

  constructor(
    private _sessionService: SessionScanningServiceProxy,
    injector: Injector
  ) {
    super(injector);
  }

  ngOnChanges() {
    if (this.session) {
      this.getConfig();
    } else {
      this.config = null;
    }
  }

  getConfig() {
    this.loading = true;
    this._sessionService.getSessionConfig(this.event.id, this.session.id)
      .pipe(finalize(() => this.loading = false))
      .subscribe(result => this.config = result);
  }

}
