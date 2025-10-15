import { Component, Injector, OnInit } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { EventOnsitePortalSettings, EventServiceProxy } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-onsite-portal-settings',
  templateUrl: './onsite-portal-settings.component.html',
  styleUrls: ['./onsite-portal-settings.component.css']
})
export class OnsitePortalSettingsComponent extends AppComponentBase implements OnInit {


  loading = false;

  /* The following line and the getSettings() have been changed to help with the move to the upgrade. Should be possible to revert back to what they were in the old system once these settings are fully working if needed. */
  settings: EventOnsitePortalSettings = new EventOnsitePortalSettings();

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
    this._eventService.getOnsitePortalSettings(this.event.id)
      .pipe(finalize(() => this.loading = false))
      .subscribe(
        result => {
          console.log('Onsite portal settings loaded:', result);
          this.settings = result || new EventOnsitePortalSettings();
        },
        error => {
          console.error('Error loading onsite portal settings:', error);
          this.notify.error('Failed to load onsite portal settings');
        }
      );
  }

  saveSettings() {
    this._eventService.updateOnsitePortalSettings(this.event.id, this.settings)
      .pipe(finalize(() => this.loading = false))
      .subscribe(result => {
        this.notify.success(this.l('SuccessfullySaved'));
      });
  }


}
