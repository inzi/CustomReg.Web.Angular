import { Component, OnInit, Injector, Input, OnChanges } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { FormListDto, EventServiceProxy, PutFormAnalyticsSettingsInputDto, FormAnalyticsSettings } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'form-analytics-settings',
    templateUrl: './analytics.component.html',
    styleUrls: ['./analytics.component.css']
})
export class AnalyticsComponent extends AppComponentBase implements OnChanges {

    @Input() form: FormListDto;

    editEnabled = false;

    updateDto: PutFormAnalyticsSettingsInputDto;

    saving = false;

    constructor(
        injector: Injector,
        private _eventService: EventServiceProxy
    ) {
        super(injector);
    }

    ngOnChanges() {
        this.updateDto = new PutFormAnalyticsSettingsInputDto({
            eventId: this.event.id,
            formId: this.form.id,
            googleAnalyticsTrackingId: this.form.analyticsSettings && this.form.analyticsSettings.googleAnalyticsTrackingId,
            googleTagManagerContainerId: this.form.analyticsSettings && this.form.analyticsSettings.googleTagManagerContainerId,
        });
    }

    addGoogleAnalytics() {
        this.updateDto.googleAnalyticsTrackingId = '';
        this.editEnabled = true;
    }
    removeGoogleAnalytics() {
        this.updateDto.googleAnalyticsTrackingId = null;
        this.editEnabled = true;
    }

    save() {
        this.saving = true;
        this._eventService.putFormAnalyticsSettings(this.updateDto)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.editEnabled = false;
                this.form.analyticsSettings = new FormAnalyticsSettings(this.updateDto);
                this.notify.success(this.l('SavedSuccessfully'));
            });
    }

}
