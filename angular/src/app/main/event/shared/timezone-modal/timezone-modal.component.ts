import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { 
    EventServiceProxy, 
    UpdateEventInput, 
    EventDto,
    TimingServiceProxy,
    NameValueDto,
    SettingScopes
} from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'app-timezone-modal',
    templateUrl: './timezone-modal.component.html',
    styleUrls: ['./timezone-modal.component.css']
})
export class TimezoneModalComponent extends AppComponentBase implements OnInit {
    
    @ViewChild('timezoneModal', { static: false }) modal: ModalDirective;
    
    saving = false;
    eventId: number;
    selectedTimezone = '';
    loadingTimezones = false;
    hasMadeSelection = false;
    
    timezones: NameValueDto[] = [];
    
    constructor(
        injector: Injector,
        private _eventService: EventServiceProxy,
        private _timingService: TimingServiceProxy
    ) {
        super(injector);
    }

    ngOnInit(): void {
        this.loadTimezones();
    }
    
    loadTimezones(): void {
        this.loadingTimezones = true;
        this._timingService.getTimezones(SettingScopes.Application)
            .pipe(finalize(() => this.loadingTimezones = false))
            .subscribe((result) => {
                this.timezones = result.items;
            });
    }

    show(eventId: number): void {
        this.eventId = eventId;
        this.selectedTimezone = '';
        this.hasMadeSelection = false;
        this.modal.show();
    }

    // Gets the effective timezone value, normalizing "Default [UTC]" to UTC.
    getEffectiveTimezone(): string {
        if (!this.selectedTimezone) {
            // Check if empty value corresponds to "Default [UTC]" option.
            // Look for a timezone option with empty value and name containing "Default" and "UTC".
            const defaultUtcTimezone = this.timezones.find(tz => 
                tz.value === '' && tz.name && 
                tz.name.toLowerCase().includes('default') && 
                tz.name.toLowerCase().includes('utc')
            );
            
            if (defaultUtcTimezone) {
                // Find the actual UTC timezone value (not the default one).
                // Look for UTC timezone that doesn't have "default" in its name.
                const utcTimezone = this.timezones.find(tz => 
                    tz.value && tz.value !== '' && tz.name && 
                    (tz.name.toLowerCase() === 'utc' || 
                     (tz.name.toLowerCase().includes('utc') && !tz.name.toLowerCase().includes('default')) ||
                     tz.value.toLowerCase().includes('utc'))
                );
                return utcTimezone ? utcTimezone.value : '';
            }
            // If empty but no "Default [UTC]" option exists, return empty (invalid selection).
            return '';
        }
        return this.selectedTimezone;
    }

    // Checks if a valid timezone is selected (including "Default [UTC]").
    hasValidTimezone(): boolean {
        // If a non-empty timezone is selected, it's valid.
        if (this.selectedTimezone && this.selectedTimezone.trim() !== '') {
            return true;
        }
        
        // If empty, check if it corresponds to "Default [UTC]" option (a valid timezone with empty value).
        // The placeholder "Select Time Zone..." is not a valid selection.
        // Only allow empty value if user has made a selection AND "Default [UTC]" exists.
        if ((!this.selectedTimezone || this.selectedTimezone === '') && this.hasMadeSelection) {
            const defaultUtcTimezone = this.timezones.find(tz => 
                tz.value === '' && tz.name && 
                tz.name.toLowerCase().includes('default') && 
                tz.name.toLowerCase().includes('utc')
            );
            
            // Valid only if "Default [UTC]" exists and we can find a UTC timezone to map it to.
            if (defaultUtcTimezone) {
                const utcTimezone = this.timezones.find(tz => 
                    tz.value && tz.value !== '' && tz.name && 
                    (tz.name.toLowerCase() === 'utc' || 
                     (tz.name.toLowerCase().includes('utc') && !tz.name.toLowerCase().includes('default')) ||
                     tz.value.toLowerCase().includes('utc'))
                );
                return !!utcTimezone;
            }
        }
        // Empty value without selection or without "Default [UTC]" means "Select Time Zone..." placeholder is selected.
        return false;
    }
    
    onTimezoneChange(): void {
        this.hasMadeSelection = true;
    }

    save(): void {
        const effectiveTimezone = this.getEffectiveTimezone();
        
        if (!effectiveTimezone) {
            this.message.error(this.l('PleaseSelectTimezone'));
            return;
        }

        this.saving = true;
        
        this._eventService.getEvent(this.eventId)
            .subscribe((event: EventDto) => {
                const updateInput = new UpdateEventInput();
                updateInput.id = this.eventId;
                updateInput.name = event.name;
                updateInput.startDay = event.startDay;
                updateInput.endDay = event.endDay;
                (updateInput as any).timeZoneId = effectiveTimezone;
                
                this._eventService.updateEvent(updateInput)
                    .pipe(finalize(() => this.saving = false))
                    .subscribe(() => {
                        this.notify.success(this.l('TimezoneSavedSuccessfully'));
                        this.close();
                        // Reload the current component
                        window.location.reload();
                    });
            });
    }

    close(): void {
        this.modal.hide();
    }
}

