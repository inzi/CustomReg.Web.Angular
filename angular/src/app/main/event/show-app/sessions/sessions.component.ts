import { Component, OnInit, Injector, ViewChild, AfterViewInit } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import {
    ShowAppServiceProxy,
    ShowAppSessionDto,
    ShowAppSpeakerDto,
    EventServiceProxy,
    SmsCampaignsServiceProxy,
    ValidateEventTimezoneOutput,
} from '@shared/service-proxies/service-proxies';
import { TimezoneConversionService } from '@app/shared/services/timezone-conversion.service';
import { TimezoneModalComponent } from '@app/main/event/shared/timezone-modal/timezone-modal.component';
import { finalize } from 'rxjs/operators';
import { v4 as uuidv4 } from 'uuid';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import * as moment from 'moment-timezone';
import { DateTime } from 'luxon';

@Component({
    selector: 'show-app-sessions',
    templateUrl: './sessions.component.html',
    styleUrls: ['./sessions.component.css'],
    animations: [appModuleAnimation()],
})
export class SessionsComponent extends AppComponentBase implements OnInit, AfterViewInit {
    @ViewChild('timezoneModal', { static: false }) timezoneModal: TimezoneModalComponent;

    tenantId: number = abp.session.tenantId;
    sessions: ShowAppSessionDto[];
    editingSessionId: string;
    sessionBeingEdited: ShowAppSessionDto = null;
    speakerBeingEdited: ShowAppSpeakerDto = null;
    loading = false;
    newTrackName: string = '';
    newDocumentURL: string = '';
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
        this.validateEventTimezone();
        this.loadSsessions();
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

    loadSsessions(silent: boolean = false) {
        if (!silent) {
            this.loading = true;
        }
        this._showAppServiceProxy.getSessionsForEvent(this.tenantId, this.event.id).subscribe((result) => {
            this.sessions = result || [];
            this.sessions.sort((a, b) =>
                moment(a.startDateTime, 'YYYY-MM-DDTHH:mm').diff(moment(b.startDateTime, 'YYYY-MM-DDTHH:mm'))
            );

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

    formatTimeForDisplay(dateTime: DateTime): string {
        if (!dateTime || !dateTime.isValid) {
            return '';
        }
        // Convert Luxon DateTime to Moment for formatting
        return moment(dateTime.toJSDate()).format('LT');
    }

    startDateTimeChanged(event) {
        this.sessionBeingEdited.startDateTime = DateTime.fromJSDate(moment(event).toDate());
    }

    endDateTimeChanged(event) {
        this.sessionBeingEdited.endDateTime = DateTime.fromJSDate(moment(event).toDate());
    }

    createSession() {
        this.editingSessionId = null;
        this.sessionBeingEdited = ShowAppSessionDto.fromJS({});
        const now = moment().utc().tz(this.eventTimezoneIANA);
        this.sessionBeingEdited.startDateTime = DateTime.fromJSDate(now.toDate());
        this.sessionBeingEdited.endDateTime = DateTime.fromJSDate(now.toDate());
        this.sessionBeingEdited.tracks = [];
        this.sessionBeingEdited.docmentURLs = [];
        this.sessionBeingEdited.speakers = [];
    }

    editSession(session: ShowAppSessionDto) {
        this.editingSessionId = session.id;
        // Create a deep copy so changes don't affect the original until saved.
        this.sessionBeingEdited = ShowAppSessionDto.fromJS(session.toJSON());
    }

    deleteSession(session: ShowAppSessionDto) {
        this.message.confirm(this.l('ShowAppSessionDeleteSessionDescription'), this.l('AreYouSure'), (result: boolean) => {
            if (result) {
                this._showAppServiceProxy.postSessionDelete(session).subscribe(
                    () => {
                        // Remove the session from the local array immediately.
                        const index = this.sessions.findIndex((s) => s.id === session.id);
                        if (index !== -1) {
                            this.sessions.splice(index, 1);
                        }
                        // Clear the editing session if it was the one being deleted.
                        if (this.sessionBeingEdited && this.sessionBeingEdited.id === session.id) {
                            this.sessionBeingEdited = null;
                        }
                        this.notify.success(this.l('SuccessfullyDeleted'));
                        // Reload in the background to ensure data consistency.
                        this.loadSsessions(true);
                    },
                    () => {
                        this.message.error(this.l('ErrorDeleting'));
                    }
                );
            }
        });
    }

    addTrack() {
        if (this.newTrackName && this.newTrackName.trim()) {
            this.sessionBeingEdited.tracks.push(this.newTrackName.trim());
            this.newTrackName = '';
        }
    }

    removeTrack(index: number) {
        this.sessionBeingEdited.tracks.splice(index, 1);
    }

    addDocumentURL() {
        if (this.newDocumentURL && this.newDocumentURL.trim()) {
            this.sessionBeingEdited.docmentURLs.push(this.newDocumentURL.trim());
            this.newDocumentURL = '';
        }
    }

    removeDocumentURL(index: number) {
        this.sessionBeingEdited.docmentURLs.splice(index, 1);
    }

    addSpeaker() {
        this.speakerBeingEdited = ShowAppSpeakerDto.fromJS({});
    }

    isEditingSpeaker(): boolean {
        if (!this.speakerBeingEdited || !this.sessionBeingEdited || !this.sessionBeingEdited.speakers) {
            return false;
        }
        return this.speakerBeingEdited.id !== undefined && 
               this.sessionBeingEdited.speakers.some((speaker) => speaker.id === this.speakerBeingEdited.id);
    }

    saveSpeaker(speaker: ShowAppSpeakerDto) {
        if (speaker.id === undefined) {
            speaker.id = uuidv4();
        }
        
        // Check if speaker already exists in the array
        const existingIndex = this.sessionBeingEdited.speakers.findIndex((s) => s.id === speaker.id);
        
        if (existingIndex !== -1) {
            // Update existing speaker
            this.sessionBeingEdited.speakers[existingIndex] = speaker;
        } else {
            // Add new speaker
            this.sessionBeingEdited.speakers.push(speaker);
        }
        
        this.speakerBeingEdited = null;
    }

    editSpeaker(speaker: ShowAppSpeakerDto) {
        // Create a copy so changes don't affect the original until saved
        this.speakerBeingEdited = ShowAppSpeakerDto.fromJS(speaker.toJSON());
    }

    deleteSpeaker(id: string): void {
        let index = this.sessionBeingEdited.speakers.findIndex((a) => a.id === id);
        this.sessionBeingEdited.speakers.splice(index, 1);
    }

    saveSession(session: ShowAppSessionDto) {
        if (this.sessionBeingEdited.id === undefined) {
            this.sessionBeingEdited.id = uuidv4();
        }

        // Convert timezone before saving
        const sessionToSave = ShowAppSessionDto.fromJS(this.sessionBeingEdited.toJSON());
        const startMoment = moment(this.sessionBeingEdited.startDateTime.toString()).utc().tz(this.eventTimezoneIANA);
        const endMoment = moment(this.sessionBeingEdited.endDateTime.toString()).utc().tz(this.eventTimezoneIANA);
        sessionToSave.startDateTime = DateTime.fromJSDate(startMoment.toDate());
        sessionToSave.endDateTime = DateTime.fromJSDate(endMoment.toDate());
        
        console.log('Start DateTime with timezone:', sessionToSave.startDateTime.toFormat('LLL'));
        console.log('End DateTime with timezone:', sessionToSave.endDateTime.toFormat('LLL'));

        sessionToSave.tenantId = abp.session.tenantId;
        sessionToSave.eventId = this.event.id;

        this.sessionBeingEdited = null;

        this._showAppServiceProxy.updateSession(sessionToSave).subscribe(
            () => {
                this.notify.success(this.l('SuccessfullySaved'));
                // Reload in the background to ensure data consistency.
                this.loadSsessions(true);
            },
            () => {
                this.message.error(this.l('ErrorSaving'));
            }
        );
    }
}
