import { Component, OnInit, Injector } from '@angular/core';
import { EventServiceProxy, EventAttendeePortalSettings } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { AppComponentBase } from '@shared/common/app-component-base';
import { countries, Country } from 'typed-countries';
import DefaultVisaLetter from './default-visa-letter';
import DefaultDocument from './default-document';
import { EditorModule } from 'primeng/editor';

@Component({
  selector: 'app-attendee-portal-settings',
  templateUrl: './attendee-portal-settings.component.html',
  styleUrls: ['./attendee-portal-settings.component.css']
})
export class AttendeePortalSettingsComponent extends AppComponentBase implements OnInit {

  loading = false;

  settings: EventAttendeePortalSettings;

  countries: Country[] = countries;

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
    this._eventService.getAttendeePortalSettings(this.event.id)
      .pipe(finalize(() => this.loading = false))
      .subscribe(result => this.settings = result);
  }

  saveSettings() {
    this._eventService.updateAttendeePortalSettings(this.event.id, this.settings)
      .pipe(finalize(() => this.loading = false))
      .subscribe(result => {
        this.notify.success(this.l('SuccessfullySaved'));
      });
  }


  toggleVisaLetterEnabled() {
    if (this.settings.visaLetterEnabled) {
      this.settings.visaLetterDefinition = this.settings.visaLetterDefinition || DefaultVisaLetter;
      this.settings.visaLetterExcludeCountry = this.settings.visaLetterExcludeCountry || countries.find(c => c.iso === 'US').name;
    } else {
      //nothing
    }
  }
  
  addDocument2() {
    this.settings.document2Enabled = true;
    this.settings.document2Title = this.settings.document2Title || "Document Name";
    this.settings.document2Definition = this.settings.document2Definition || DefaultDocument;
  }

  removeDocument2() {
    this.settings.document2Enabled = false;
  }

  addDocument3() {   
    this.settings.document3Enabled = true;
    this.settings.document3Title = this.settings.document3Title || "Document Name";
    this.settings.document3Definition = this.settings.document3Definition || DefaultDocument;
  }

  removeDocument3() {
    this.settings.document3Enabled = false;
  }

}
