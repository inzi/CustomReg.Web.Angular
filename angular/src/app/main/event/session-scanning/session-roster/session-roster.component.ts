import { Component, OnInit, Injector, Input, OnChanges } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { SessionScanningServiceProxy, SessionDto, RegistrantListDto } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-session-roster',
  templateUrl: './session-roster.component.html',
  styleUrls: ['./session-roster.component.css']
})
export class SessionRosterComponent extends AppComponentBase implements OnChanges {

  @Input() session: SessionDto;

  registrants: RegistrantListDto[];

  loading = false;

  constructor(
    private _sessionService: SessionScanningServiceProxy,
    injector: Injector
  ) {
    super(injector);
  }

  ngOnChanges() {
    if (this.session) {
      this.getRoster();
    } else {
      this.registrants = null;
    }
  }

  getRoster() {
    if (this.session) {
      this.loading = true;
      this._sessionService.getSessionRoster(this.event.id, this.session.id)
          .pipe(finalize(() => this.loading = false))
          .subscribe(result => this.registrants = result);
    }
  }

}
