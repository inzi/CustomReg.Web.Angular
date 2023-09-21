import { Component, OnInit, Injector } from '@angular/core';
import { EventServiceProxy, EventExhibitorPortalSettings } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
  selector: 'app-exhibitor-portal-settings',
  templateUrl: './exhibitor-portal-settings.component.html',
  styleUrls: ['./exhibitor-portal-settings.component.css']
})
export class ExhibitorPortalSettingsComponent extends AppComponentBase implements OnInit {

  loading = false;

  settings: EventExhibitorPortalSettings;

  constructor(
    injector: Injector,
    private _eventService: EventServiceProxy
  ) {
    super(injector);
  }

  ngOnInit() {
    this.getSettings();
  }

  getSettings() {
    this.loading = true;
    this._eventService.getExhibitorPortalSettings(this.event.id)
      .pipe(finalize(() => this.loading = false))
      .subscribe(result => this.settings = result);
  }

  saveSettings() {
    this._eventService.updateExhibitorPortalSettings(this.event.id, this.settings)
      .pipe(finalize(() => this.loading = false))
      .subscribe(result => {
        this.notify.success(this.l('SuccessfullySaved'));
      });
  }

}
