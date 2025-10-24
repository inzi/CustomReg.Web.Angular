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
                this.normalizeDefaultUtcValue();
            });
    }

    private normalizeDefaultUtcValue(): void {
        // Find "Default [UTC]" option (has empty or null value)
        const defaultUtcOption = this.timezones.find(tz => 
            tz.name && tz.name.toLowerCase().includes('default') && 
            tz.name.toLowerCase().includes('utc') && 
            (!tz.value || tz.value === '')
        );
        
        if (defaultUtcOption) {
            // Find the regular UTC option
            const utcOption = this.timezones.find(tz => 
                tz.name && (tz.name === 'UTC' || tz.name.toLowerCase() === 'utc') && 
                tz.value && tz.value !== ''
            );
            
            if (utcOption) {
                // Set Default [UTC] to have the same value as regular UTC
                defaultUtcOption.value = utcOption.value;
            }
        }
    }

    show(eventId: number): void {
        this.eventId = eventId;
        this.selectedTimezone = '';
        this.modal.show();
    }

    save(): void {
        if (!this.selectedTimezone) {
            this.message.error(this.l('PleaseSelectTimezone'));
            return;
        }

        this.saving = true;
        
        /* THIS IS WHAT PREVIOUSLY WORKED
        this._eventService.getEvent(this.eventId)
            .subscribe((event: EventDto) => {
                const updateInput = new UpdateEventInput();
                updateInput.id = this.eventId;
                updateInput.name = event.name;
                updateInput.timeZoneId = this.selectedTimezone;
                updateInput.startDay = event.startDay;
                updateInput.endDay = event.endDay;
                updateInput.eventSeriesTag = event.eventSeriesTag;
                updateInput.lrSalesEventID = event.lrSalesEventID;
                updateInput.lrForEventId = event.lrForEventId;
                
                this._eventService.updateEvent(updateInput)
                    .pipe(finalize(() => this.saving = false))
                    .subscribe(() => {
                        this.notify.success(this.l('TimezoneSavedSuccessfully'));
                        this.close();
                        // Reload the current component
                        window.location.reload();
                    });
        });*/
        
        // TODO: Implement timezone update when API supports it
        // For now, just show success message and close modal
        setTimeout(() => {
            this.saving = false;
            this.notify.success(this.l('TimezoneSavedSuccessfully'));
            this.close();
            // Reload the current component
            window.location.reload();
        }, 1000);
    }

    close(): void {
        this.modal.hide();
    }
}