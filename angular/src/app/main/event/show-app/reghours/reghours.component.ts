import { Component, OnInit, Injector, ViewChild, AfterViewInit } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { TimezoneConversionService } from '@app/shared/services/timezone-conversion.service';
import {
    ShowAppServiceProxy,
    ShowAppShowHoursDto,
    ShowAppShowHourEntryDto,
    EventServiceProxy,
    SmsCampaignsServiceProxy,
    ValidateEventTimezoneOutput,
} from '@shared/service-proxies/service-proxies';
import { TimezoneModalComponent } from '@app/main/event/shared/timezone-modal/timezone-modal.component';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment-timezone';
import { DateTime } from 'luxon';
import { v4 as uuidv4 } from 'uuid';
import { appModuleAnimation } from '@shared/animations/routerTransition';

@Component({
    selector: 'show-app-reghours',
    templateUrl: './reghours.component.html',
    styleUrls: ['./reghours.component.css'],
    animations: [appModuleAnimation()],
})
export class RegHoursComponent extends AppComponentBase implements OnInit, AfterViewInit {
    @ViewChild('timezoneModal', { static: false }) timezoneModal: TimezoneModalComponent;

    tenantId: number = abp.session.tenantId;
    showHours: ShowAppShowHoursDto;
    hourEntryBeingEdited: ShowAppShowHourEntryDto = null;
    loading = false;
    moment = moment;

    // Timezone properties
    eventTimezoneIANA: string = '';
    eventTimezoneDisplay: string = '';
    timezoneReady = false;
    validatingTimezone = false;

    constructor(
        injector: Injector,
        private _showAppServiceProxy: ShowAppServiceProxy,
        private _eventService: EventServiceProxy,
        private _timezoneService: TimezoneConversionService,
        private _smsCampaignService: SmsCampaignsServiceProxy
    ) {
        super(injector);
    }

    ngOnInit() {
        this.showHours = new ShowAppShowHoursDto();
        this.showHours.id = uuidv4();
        this.showHours.partitionKey = this.tenantId + '-' + this.event.id;
        this.showHours.tenantId = this.tenantId;
        this.showHours.eventId = this.event.id;
        this.showHours.hours = [];

        this.validateEventTimezone();
        this.loadShowHours();
    }

    ngAfterViewInit() {}

    validateEventTimezone(): void {
        this.validatingTimezone = true;
        this._smsCampaignService.validateEventTimezone(this.event.id)
            .pipe(finalize(() => this.validatingTimezone = false))
            .subscribe((result: ValidateEventTimezoneOutput) => {
                if (!result.hasTimezone) {
                    this.message.error(this.l('EventTimeZoneRequiredMessage'), this.l('TimeZoneRequired'))
                        .then(() => {
                            // Show timezone setting modal
                            this.showTimezoneModal();
                        });
                } else {
                    this.eventTimezoneDisplay = result.timeZoneId;
                    // Convert Windows timezone to IANA timezone
                    this._timezoneService.convertToIANA(result.timeZoneId)
                        .subscribe(ianaTimezone => {
                            this.eventTimezoneIANA = ianaTimezone;
                            this.timezoneReady = true;
                            console.log('Event timezone converted:', result.timeZoneId, '->', ianaTimezone);
                        });
                }
            });
    }

    showTimezoneModal(): void {
        if (this.timezoneModal) {
            this.timezoneModal.show(this.event.id);
        } else {
            this.message.error(this.l('PleaseSetEventTimeZoneInSettings'));
        }
    }

    loadShowHours(silent: boolean = false) {
        if (!silent) {
            this.loading = true;
        }
        this._showAppServiceProxy.getRegistrationHours(this.tenantId, this.event.id).subscribe((result) => {
            if (result !== null) {
                this.showHours = result;
            }
            if (!silent) {
                this.loading = false;
            }
        });
    }

    formatDateTimeForInput(dateTime: DateTime): string {
        if (!dateTime || !dateTime.isValid) {
            return '';
        }
        return dateTime.toFormat('yyyy-MM-dd\'T\'HH:mm');
    }

    formatDateTimeForDisplay(dateTime: DateTime): string {
        if (!dateTime || !dateTime.isValid) {
            return '';
        }
        // Convert Luxon DateTime to Moment for formatting
        return moment(dateTime.toJSDate()).format('LLL');
    }

    formatDateForDisplay(dateTime: DateTime): string {
        if (!dateTime || !dateTime.isValid) {
            return '';
        }
        // Convert Luxon DateTime to Moment for formatting
        return moment(dateTime.toJSDate()).format('LL');
    }

    formatTimeForDisplay(dateTime: DateTime): string {
        if (!dateTime || !dateTime.isValid) {
            return '';
        }
        // Convert Luxon DateTime to Moment for formatting
        return moment(dateTime.toJSDate()).format('LT');
    }

    startDateTimeChanged(event) {
        this.hourEntryBeingEdited.startDateTime = DateTime.fromJSDate(moment(event).toDate());
    }

    endDateTimeChanged(event) {
        this.hourEntryBeingEdited.endDateTime = DateTime.fromJSDate(moment(event).toDate());
    }

    createShowHourEntry() {
        this.hourEntryBeingEdited = new ShowAppShowHourEntryDto();
        this.hourEntryBeingEdited.id = uuidv4();
        const now = moment().utc().tz(this.eventTimezoneIANA);
        this.hourEntryBeingEdited.startDateTime = DateTime.fromJSDate(now.toDate());
        this.hourEntryBeingEdited.endDateTime = DateTime.fromJSDate(now.toDate());
    }

    editShowHourEntry(hours: ShowAppShowHourEntryDto) {
        // Create a deep copy so changes don't affect the original until saved.
        this.hourEntryBeingEdited = ShowAppShowHourEntryDto.fromJS(hours.toJSON());
    }

    deleteShowHourEntry(hours: ShowAppShowHourEntryDto) {
        this.message.confirm(this.l('ShowAppDeleteRegHoursDescription'), this.l('AreYouSure'), (result: boolean) => {
            if (result) {
                // Remove the hour entry from the local array immediately.
                const index = this.showHours.hours.findIndex((a) => a.id === hours.id);
                if (index !== -1) {
                    this.showHours.hours.splice(index, 1);
                }
                // Clear the editing entry if it was the one being deleted.
                if (this.hourEntryBeingEdited && this.hourEntryBeingEdited.id === hours.id) {
                    this.hourEntryBeingEdited = null;
                }
                
                // Save to API
                if (this.showHours.id === undefined) {
                    this.showHours.id = uuidv4();
                }
                this.showHours.tenantId = abp.session.tenantId;
                this.showHours.eventId = this.event.id;
                
                this._showAppServiceProxy.updateRegistrationHours(this.showHours).subscribe(
                    (apiResult) => {
                        this.notify.success(this.l('SuccessfullyDeleted'));
                        // Reload in the background to ensure data consistency.
                        this.loadShowHours(true);
                    },
                    () => {
                        this.message.error(this.l('ErrorDeleting'));
                        // Reload to restore original state on error
                        this.loadShowHours(true);
                    }
                );
            }
        });
    }

    isEditingEntry(): boolean {
        if (!this.hourEntryBeingEdited || !this.showHours.hours) {
            return false;
        }
        return this.showHours.hours.some((entry) => entry.id === this.hourEntryBeingEdited.id);
    }

    saveHourEntry(hours: ShowAppShowHourEntryDto) {
        // Convert timezone before saving
        const entryToSave = ShowAppShowHourEntryDto.fromJS(hours.toJSON());
        const startMoment = moment(hours.startDateTime.toString()).utc().tz(this.eventTimezoneIANA);
        const endMoment = moment(hours.endDateTime.toString()).utc().tz(this.eventTimezoneIANA);
        entryToSave.startDateTime = DateTime.fromJSDate(startMoment.toDate());
        entryToSave.endDateTime = DateTime.fromJSDate(endMoment.toDate());
        
        console.log('Start DateTime with timezone:', entryToSave.startDateTime.toFormat('LLL'));
        console.log('End DateTime with timezone:', entryToSave.endDateTime.toFormat('LLL'));
        
        this.hourEntryBeingEdited = null;
        
        // Create a copy of showHours for the API call
        const showHoursToSave = ShowAppShowHoursDto.fromJS(this.showHours.toJSON());
        if (showHoursToSave.id === undefined) {
            showHoursToSave.id = uuidv4();
        }
        showHoursToSave.tenantId = abp.session.tenantId;
        showHoursToSave.eventId = this.event.id;
        
        if (showHoursToSave.hours === undefined) {
            showHoursToSave.hours = [];
        }
        let existingIndex = showHoursToSave.hours.findIndex((a) => a.id === entryToSave.id);
        if (existingIndex !== -1) {
            showHoursToSave.hours[existingIndex] = entryToSave;
        } else {
            showHoursToSave.hours.push(entryToSave);
        }

        this._showAppServiceProxy.updateRegistrationHours(showHoursToSave).subscribe(
            (result) => {
                if (result === true) {
                    this.notify.success(this.l('SuccessfullySaved'));
                    // Reload in the background to ensure data consistency.
                    this.loadShowHours(true);
                } else {
                    this.message.error(this.l('ErrorSaving'));
                    // Reload to restore original state on error
                    this.loadShowHours(true);
                }
            },
            () => {
                this.message.error(this.l('ErrorSaving'));
                // Reload to restore original state on error
                this.loadShowHours(true);
            }
        );
    }
}
