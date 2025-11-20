import { Component, Injector, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { 
    SmsCampaignsServiceProxy, 
    CreateWizardSmsCampaignDto, 
    SmsCampaignFilterDto, 
    ValidateEventTimezoneOutput,
    PreviewSmsCampaignInput,
    PreviewSmsCampaignOutput,
    EnumSmsAccountSettingType,
    SmsCampaignDto,
    PagedResultDtoOfSmsCampaignDto
} from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment-timezone';
import { DateTime } from 'luxon';
import { TimezoneModalComponent } from './timezone-modal/timezone-modal.component';
import { TimezoneConversionService } from '@app/shared/services/timezone-conversion.service';

@Component({
    templateUrl: './texting.component.html',
    styleUrls: ['./texting.component.css'],
    animations: [appModuleAnimation()]
})
export class TextingComponent extends AppComponentBase implements OnInit, OnDestroy {
    
    @ViewChild('timezoneModal', { static: false }) timezoneModal: TimezoneModalComponent;
    
    // Wizard steps
    currentStep = 1;
    totalSteps = 4;
    
    // Step 1: Message
    messageText = '';
    messageCharCount = 0;
    messageSegments = 1;
    maxMessageLength = 1600; // 10 SMS segments
    singleSmsLength = 160;
    optOutText = 'Reply STOP to quit';
    optOutSeparator = '\n'; // Newline between message and opt-out text
    
    // Step 2: Recipients
    filterConfiguration: SmsCampaignFilterDto = new SmsCampaignFilterDto();
    totalRecipients = 0;
    previewRecipients: any[] = [];
    
    // Step 3: Timing
    sendImmediately = true;
    scheduledDate: Date;
    scheduledTime: string = '12:00';
    eventTimezone: string = '';
    eventTimezoneId: string = '';
    eventTimezoneIANA: string = ''; // IANA timezone for moment-timezone
    timezoneReady = false; // Flag to indicate IANA timezone is loaded
    minDate: Date = new Date();
    
    // Step 4: Summary
    estimatedCost = 0;
    
    // Loading states
    saving = false;
    loadingPreview = false;
    validatingTimezone = false;
    
    // Event ID
    eventId: number;
    
    // Available placeholders
    availablePlaceholders = [
        { value: '{{FIRST_NAME}}', description: 'Registrant first name' },
        { value: '{{LAST_NAME}}', description: 'Registrant last name' },
        { value: '{{FULL_NAME}}', description: 'Registrant full name' },
        { value: '{{EVENT_NAME}}', description: 'Event name' },
        { value: '{{EVENT_START_DATE}}', description: 'Event start date' },
        { value: '{{EVENT_END_DATE}}', description: 'Event end date' },
        { value: '{{CONFIRMATION_NUMBER}}', description: 'Registration confirmation number' },
        { value: '{{COMPANY_NAME}}', description: 'Registrant company' },
        { value: '{{EMAIL_ADDRESS}}', description: 'Registrant email' },
        { value: '{{MOBILE_NUMBER}}', description: 'Registrant mobile number' },
        { value: '{{PACKAGE_NAME}}', description: 'Registration package name' },
        { value: '{{AMOUNT_DUE}}', description: 'Amount due' },
        { value: '{{TOTAL_PAID}}', description: 'Total paid' },
        { value: '{{CONTINUE_URL}}', description: 'Continue URL' },
        { value: '{{DATE}}', description: 'Current date' },
    ];
    
    // SMS campaigns
    allCampaigns: SmsCampaignDto[] = [];
    unsentCampaigns: SmsCampaignDto[] = [];
    sentCampaigns: SmsCampaignDto[] = [];
    filteredUnsentCampaigns: SmsCampaignDto[] = [];
    filteredSentCampaigns: SmsCampaignDto[] = [];
    loadingCampaigns = false;
    editingCampaignId: string | null = null;
    showPreviousCampaigns = false;
    cloningCampaignId: string | null = null;
    campaignFilterText = '';
    sortField = 'creationTime';
    sortOrder: 'asc' | 'desc' = 'desc';
    autoRefreshEnabled = false;
    autoRefreshInterval: any = null;
    
    constructor(
        injector: Injector,
        private _smsCampaignService: SmsCampaignsServiceProxy,
        private _timezoneService: TimezoneConversionService
    ) {
        super(injector);
    }

    ngOnInit(): void {
        this.eventId = this.event.id;
        this.filterConfiguration.conditions = [];
        this.filterConfiguration.logicType = 0; // And
        this.scheduledDate = moment().add(1, 'hour').toDate();
        
        // Load SMS configuration
        this.loadSmsConfiguration();
        
        // Validate event timezone on load
        this.validateEventTimezone();
        
        // Initialize character count
        this.onMessageChange();
        
        // Load unsent campaigns
        this.loadUnsentCampaigns();
    }

    loadSmsConfiguration(): void {
        this._smsCampaignService.getSmsConfiguration()
            .subscribe((result: any) => {
                if (result && result.characterLimit) {
                    this.singleSmsLength = result.characterLimit;
                    // Recalculate message counts if there's already a message
                    if (this.message) {
                        this.onMessageChange();
                    }
                }
            });
    }

    validateEventTimezone(): void {
        this.validatingTimezone = true;
        this._smsCampaignService.validateEventTimezone(this.event.id)
            .pipe(finalize(() => this.validatingTimezone = false))
            .subscribe((result: ValidateEventTimezoneOutput) => {
                if (!result.hasTimezone) {
                    this.message.error(this.l('EventTimeZoneRequiredMessage'), this.l('TimeZoneRequired'))
                        .then(() => {
                            // Show timezone setting modal or redirect to settings
                            this.showTimezoneModal();
                        });
                } else {
                    this.eventTimezone = result.timeZoneName;
                    this.eventTimezoneId = result.timeZoneId;
                    // Convert Windows timezone to IANA timezone
                    this._timezoneService.convertToIANA(result.timeZoneId)
                        .subscribe(ianaTimezone => {
                            this.eventTimezoneIANA = ianaTimezone;
                            this.timezoneReady = true;
                            console.log('Timezone converted:', result.timeZoneId, '->', ianaTimezone);
                        });
                }
            },
            (error) => {
                // If there's an error checking timezone, open the timezone modal
                console.error('Error validating event timezone:', error);
                this.showTimezoneModal();
            });
    }

    showTimezoneModal(): void {
        if (this.timezoneModal) {
            this.timezoneModal.show(this.event.id);
        } else {
            this.message.error(this.l('PleaseSetEventTimeZoneInSettings'));
        }
    }

    // Get full message with opt-out text
    getFullMessageWithOptOut(): string {
        if (!this.messageText || this.messageText.trim().length === 0) {
            return '';
        }
        return this.messageText + this.optOutSeparator + this.optOutText;
    }
    
    // Message handling
    onMessageChange(): void {
        // Calculate total message length including opt-out text
        // Always include the opt-out text and separator, even when message is empty
        const fullMessageLength = this.messageText.length + 
            this.optOutSeparator.length + 
            this.optOutText.length;
        
        this.messageCharCount = fullMessageLength;
        
        if (this.messageCharCount <= this.singleSmsLength) {
            this.messageSegments = 1;
        } else {
            // For concatenated SMS, each segment can hold 153 characters
            this.messageSegments = Math.ceil(this.messageCharCount / 153);
        }
    }

    // Navigation
    canGoNext(): boolean {
        switch (this.currentStep) {
            case 1:
                return this.messageText.length > 0 && this.messageText.length <= this.maxMessageLength;
            case 2:
                return true; // Recipients can be all or filtered
            case 3:
                return this.sendImmediately || (this.scheduledDate != null && this.scheduledTime != null);
            case 4:
                return true;
            default:
                return false;
        }
    }

    nextStep(): void {
        if (!this.canGoNext()) {
            return;
        }

        // Moving from step 2 to 3, ensure we have a final preview
        if (this.currentStep === 2) {
            this.previewCampaign();
        }

        if (this.currentStep < this.totalSteps) {
            this.currentStep++;
        }
    }

    previousStep(): void {
        if (this.currentStep > 1) {
            this.currentStep--;
        }
    }

    previewCampaign(): void {
        this.loadingPreview = true;
        
        const input = new PreviewSmsCampaignInput();
        input.eventId = this.event.id;
        input.messageText = this.getFullMessageWithOptOut();
        input.filterConfiguration = this.filterConfiguration;
        
        if (!this.sendImmediately && this.scheduledDate) {
            if (!this.timezoneReady || !this.eventTimezoneIANA) {
                this.message.error(this.l('TimezoneNotReady'));
                this.loadingPreview = false;
                return;
            }
            
            // Extract date components directly to avoid timezone shifts
            const schedDate = new Date(this.scheduledDate);
            const year = schedDate.getFullYear();
            const month = String(schedDate.getMonth() + 1).padStart(2, '0');
            const day = String(schedDate.getDate()).padStart(2, '0');
            const dateStr = `${year}-${month}-${day}`;
            // Create the datetime in the event's IANA timezone, then convert to UTC
            const dateTime = moment.tz(dateStr + ' ' + this.scheduledTime, this.eventTimezoneIANA);
            input.scheduledSendTime = DateTime.fromJSDate(dateTime.utc().toDate()); // Convert to UTC for API
        }

        this._smsCampaignService.previewSmsCampaign(input)
            .pipe(finalize(() => this.loadingPreview = false))
            .subscribe((result: PreviewSmsCampaignOutput) => {
                this.totalRecipients = result.totalRecipients;
                this.previewRecipients = result.previewRecipients;
                this.estimatedCost = result.estimatedCost;
            });
    }

    onFilterChanged(filterConfig: SmsCampaignFilterDto): void {
        this.filterConfiguration = filterConfig;
    }
    

    sendCampaign(): void {
        if (!this.eventTimezoneId) {
            this.message.error(this.l('EventTimeZoneRequired'));
            return;
        }
        
        if (!this.sendImmediately && (!this.timezoneReady || !this.eventTimezoneIANA)) {
            this.message.error(this.l('TimezoneNotReady'));
            return;
        }

        this.saving = true;
        
        const input = new CreateWizardSmsCampaignDto();
        input.eventId = this.event.id;
        input.messageText = this.getFullMessageWithOptOut();
        input.filterConfiguration = this.filterConfiguration;
        input.sendImmediately = this.sendImmediately;
        input.enumSmsAccountSettingType = 1; // Notification
        
        if (!this.sendImmediately && this.scheduledDate) {
            // Extract date components directly to avoid timezone shifts
            const schedDate = new Date(this.scheduledDate);
            const year = schedDate.getFullYear();
            const month = String(schedDate.getMonth() + 1).padStart(2, '0');
            const day = String(schedDate.getDate()).padStart(2, '0');
            const dateStr = `${year}-${month}-${day}`;
            // Create the datetime in the event's IANA timezone, then convert to UTC
            const dateTime = moment.tz(dateStr + ' ' + this.scheduledTime, this.eventTimezoneIANA);
            input.scheduledSendTime = DateTime.fromJSDate(dateTime.utc().toDate()); // Convert to UTC for storage
        }

        // If editing, we need to delete the old campaign and create a new one
        // since the wizard creates a complete campaign with schedules
        if (this.editingCampaignId) {
            this._smsCampaignService.delete(this.editingCampaignId)
                .pipe(finalize(() => this.saving = false))
                .subscribe(() => {
                    // Now create the updated campaign
                    this._smsCampaignService.createWizardCampaign(input)
                        .subscribe(() => {
                            this.notify.success(this.l('SmsCampaignUpdatedSuccessfully'));
                            this.editingCampaignId = null;
                            this.resetWizard();
                            this.loadUnsentCampaigns();
                        });
                });
        } else {
            this._smsCampaignService.createWizardCampaign(input)
                .pipe(finalize(() => this.saving = false))
                .subscribe(() => {
                    this.notify.success(this.l('SmsCampaignCreatedSuccessfully'));
                    this.resetWizard();
                    this.loadUnsentCampaigns();
                });
        }
    }

    resetWizard(): void {
        this.currentStep = 1;
        this.messageText = '';
        this.onMessageChange(); // This will set the correct character count including opt-out text
        this.filterConfiguration = new SmsCampaignFilterDto();
        this.filterConfiguration.conditions = [];
        this.filterConfiguration.logicType = 0; // And
        this.totalRecipients = 0;
        this.previewRecipients = [];
        this.sendImmediately = true;
        this.scheduledDate = moment().add(1, 'hour').toDate();
        this.scheduledTime = '12:00';
        this.estimatedCost = 0;
        this.cloningCampaignId = null;
    }

    getStepTitle(): string {
        switch (this.currentStep) {
            case 1:
                return this.l('ComposeMessage');
            case 2:
                return this.l('SelectRecipients');
            case 3:
                return this.l('ScheduleDelivery');
            case 4:
                return this.l('ReviewAndSend');
            default:
                return '';
        }
    }

    formatScheduledTime(): string {
        if (this.sendImmediately) {
            return this.l('Immediately');
        }

        if (this.scheduledDate && this.scheduledTime) {
            // Extract date components directly to avoid timezone shifts
            const schedDate = new Date(this.scheduledDate);
            const year = schedDate.getFullYear();
            const month = String(schedDate.getMonth() + 1).padStart(2, '0');
            const day = String(schedDate.getDate()).padStart(2, '0');
            const dateStr = `${year}-${month}-${day}`;
            // Display time as entered (in event timezone)
            const dateTime = moment(dateStr + ' ' + this.scheduledTime);
            return dateTime.format('MMMM DD, YYYY [at] h:mm A') + ' ' + this.eventTimezone;
        }

        return '';
    }
    
    insertPlaceholder(placeholder: string): void {
        const textarea = document.getElementById('smsMessageBody') as HTMLTextAreaElement;
        if (textarea) {
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const text = this.messageText || '';
            
            this.messageText = text.substring(0, start) + placeholder + text.substring(end);
            this.onMessageChange();
            
            // Set cursor position after inserted placeholder
            setTimeout(() => {
                textarea.focus();
                textarea.setSelectionRange(start + placeholder.length, start + placeholder.length);
            }, 0);
        }
    }
    
    getPreviewMessage(): string {
        if (!this.messageText) {
            return 'Your message will appear here...';
        }
        
        // Replace placeholders with sample data
        let preview = this.messageText;
        preview = preview.replace(/{{FirstName}}/g, 'John');
        preview = preview.replace(/{{LastName}}/g, 'Doe');
        preview = preview.replace(/{{EventName}}/g, this.event && this.event.name ? this.event.name : 'Sample Event');
        preview = preview.replace(/{{EventStartDate}}/g, this.event && this.event.startDay ? this.event.startDay.toFormat('MMM dd, yyyy') : 'Jan 01, 2024');
        preview = preview.replace(/{{EventEndDate}}/g, this.event && this.event.endDay ? this.event.endDay.toFormat('MMM dd, yyyy') : 'Jan 03, 2024');
        preview = preview.replace(/{{ConfirmationCode}}/g, 'ABC123');
        preview = preview.replace(/{{CompanyName}}/g, 'Acme Corp');
        preview = preview.replace(/{{Email}}/g, 'john.doe@example.com');
        preview = preview.replace(/{{PackageName}}/g, 'Standard Registration');
        preview = preview.replace(/{{TotalAmount}}/g, '$299.00');
        
        // Add opt-out text to preview
        if (preview.length > 0) {
            preview += this.optOutSeparator + this.optOutText;
        }
        
        return preview;
    }
    
    onSendTimingChanged(): void {
        if (!this.sendImmediately && !this.scheduledDate) {
            // Set default date to today when switching to scheduled send
            this.scheduledDate = moment().toDate();
        }
    }
    
    // Load all SMS campaigns and categorize them
    loadUnsentCampaigns(): void {
        this.loadingCampaigns = true;
        this._smsCampaignService.getAll(this.event.id, undefined, 0, 100)
            .pipe(finalize(() => this.loadingCampaigns = false))
            .subscribe((result: PagedResultDtoOfSmsCampaignDto) => {
                this.allCampaigns = result.items;
                
                // Categorize campaigns
                this.unsentCampaigns = [];
                this.sentCampaigns = [];
                
                result.items.forEach(campaign => {
                    // Check if campaign has any future schedules
                    const hasFutureSchedules = campaign.schedules && campaign.schedules.some(schedule => {
                        if (schedule.sendAfter) {
                            return moment(schedule.sendAfter).isAfter(moment());
                        }
                        return !schedule.alreadyProcessed && !schedule.sendImmediately;
                    });
                    
                    if (hasFutureSchedules) {
                        this.unsentCampaigns.push(campaign);
                    } else {
                        // Campaign has been sent or has past schedules
                        this.sentCampaigns.push(campaign);
                    }
                });
                
                // Apply filter after loading
                this.filterCampaigns();
                
                // Apply sorting after filtering
                this.sortCampaigns();
            });
    }
    
    // Edit an unsent campaign
    editCampaign(campaign: SmsCampaignDto): void {
        // Set the wizard values from the campaign
        this.editingCampaignId = campaign.id;
        
        // Strip opt-out text if present
        let messageText = campaign.messageText || '';
        const optOutIndex = messageText.lastIndexOf(this.optOutSeparator + this.optOutText);
        if (optOutIndex > 0) {
            messageText = messageText.substring(0, optOutIndex);
        }
        this.messageText = messageText;
        
        // Parse filter configuration
        if (campaign.filterConfiguration) {
            this.filterConfiguration = campaign.filterConfiguration;
        }
        
        // Set schedule information from first schedule
        if (campaign.schedules && campaign.schedules.length > 0) {
            const schedule = campaign.schedules[0];
            this.sendImmediately = schedule.sendImmediately;
            
            if (schedule.sendAfter) {
                // Convert UTC time back to event timezone for editing
                const localTime = this.eventTimezoneIANA 
                    ? moment.tz(schedule.sendAfter, this.eventTimezoneIANA)
                    : moment(schedule.sendAfter);
                this.scheduledDate = localTime.toDate();
                this.scheduledTime = localTime.format('HH:mm');
            }
        }
        
        // Calculate character count
        this.onMessageChange();
        
        // Start wizard from beginning
        this.currentStep = 1;
        
        // Scroll to top
        window.scrollTo(0, 0);
    }
    
    // Clone a campaign (can be used for both sent and unsent campaigns)
    cloneCampaign(campaign: SmsCampaignDto): void {
        // Set the wizard values from the campaign
        this.cloningCampaignId = campaign.id;
        this.editingCampaignId = null; // We're creating a new campaign, not editing
        
        // Strip opt-out text if present
        let messageText = campaign.messageText || '';
        const optOutIndex = messageText.lastIndexOf(this.optOutSeparator + this.optOutText);
        if (optOutIndex > 0) {
            messageText = messageText.substring(0, optOutIndex);
        }
        this.messageText = messageText;
        
        // Parse filter configuration
        if (campaign.filterConfiguration) {
            // Deep clone the filter configuration to avoid reference issues
            this.filterConfiguration = Object.assign(new SmsCampaignFilterDto(), campaign.filterConfiguration);
            if (campaign.filterConfiguration.conditions) {
                this.filterConfiguration.conditions = [...campaign.filterConfiguration.conditions];
            }
        } else {
            // Initialize empty filter configuration
            this.filterConfiguration = new SmsCampaignFilterDto();
            this.filterConfiguration.conditions = [];
            this.filterConfiguration.logicType = 0; // And
        }
        
        // Set schedule information from first schedule
        if (campaign.schedules && campaign.schedules.length > 0) {
            const schedule = campaign.schedules[0];
            this.sendImmediately = schedule.sendImmediately;
            
            if (schedule.sendAfter) {
                // Clone the scheduled time but set it to future (add 1 day to avoid past dates)
                const originalTime = this.eventTimezoneIANA 
                    ? moment.tz(schedule.sendAfter, this.eventTimezoneIANA)
                    : moment(schedule.sendAfter);
                
                // If the original scheduled time is in the past, set it to tomorrow at the same time
                // Otherwise, keep the original future date
                const now = moment();
                if (originalTime.isBefore(now)) {
                    const tomorrow = moment().add(1, 'day');
                    tomorrow.hour(originalTime.hour());
                    tomorrow.minute(originalTime.minute());
                    this.scheduledDate = tomorrow.toDate();
                    this.scheduledTime = originalTime.format('HH:mm');
                } else {
                    // Keep the future date as is
                    this.scheduledDate = originalTime.toDate();
                    this.scheduledTime = originalTime.format('HH:mm');
                }
            } else {
                // No scheduled time, default to 1 hour from now
                this.scheduledDate = moment().add(1, 'hour').toDate();
                this.scheduledTime = '12:00';
            }
        } else {
            // No schedules found, default to send immediately
            this.sendImmediately = true;
            this.scheduledDate = moment().add(1, 'hour').toDate();
            this.scheduledTime = '12:00';
        }
        
        // Calculate character count
        this.onMessageChange();
        
        // Start wizard from beginning
        this.currentStep = 1;
        
        // Scroll to top
        window.scrollTo(0, 0);
    }
    
    // Delete an unsent campaign
    deleteCampaign(campaign: SmsCampaignDto): void {
        this.message.confirm(
            this.l('AreYouSureYouWantToDeleteThisCampaign', campaign.name),
            this.l('DeleteCampaign'),
            (result: boolean) => {
                if (result) {
                    this._smsCampaignService.delete(campaign.id)
                        .subscribe(() => {
                            this.notify.success(this.l('CampaignDeletedSuccessfully'));
                            this.loadUnsentCampaigns();
                        });
                }
            }
        );
    }
    
    // Cancel editing or cloning
    cancelEdit(): void {
        this.editingCampaignId = null;
        this.cloningCampaignId = null;
        this.resetWizard();
    }
    
    // Show confirmation dialog for cancel action
    confirmCancel(): void {
        const isEditingOrCloning = this.editingCampaignId || this.cloningCampaignId;
        const message = isEditingOrCloning 
            ? this.l('CancelTextMessageEditText')
            : this.l('CancelTextMessageCreationText');
        
        this.message.confirm(message, this.l('CancelTextMessageCreation'), (result: boolean) => {
            if (result) {
                this.resetWizard();
            }
        });
    }
    
    // Check if campaign can be edited (not sent yet)
    canEditCampaign(campaign: SmsCampaignDto): boolean {
        // Only allow editing if campaign has future schedules
        return campaign.schedules && campaign.schedules.some(schedule => {
            if (schedule.sendAfter) {
                return moment(schedule.sendAfter).isAfter(moment());
            }
            return !schedule.sendImmediately;
        });
    }
    
    // Format campaign schedule for display
    formatCampaignSchedule(campaign: SmsCampaignDto): string {
        if (!campaign.schedules || campaign.schedules.length === 0) {
            return this.l('NoSchedule');
        }
        
        const schedule = campaign.schedules[0];
        if (schedule.sendImmediately) {
            return this.l('Immediately');
        }
        
        if (schedule.sendAfter) {
            // Convert UTC time to event timezone for display
            const localTime = this.eventTimezoneIANA 
                ? moment.tz(schedule.sendAfter, this.eventTimezoneIANA)
                : moment(schedule.sendAfter);
            return localTime.format('MMMM DD, YYYY [at] h:mm A') + ' ' + this.eventTimezone;
        }
        
        return this.l('NotScheduled');
    }
    
    // Filter campaigns based on search text
    filterCampaigns(): void {
        if (!this.campaignFilterText || this.campaignFilterText.trim() === '') {
            this.filteredUnsentCampaigns = this.unsentCampaigns;
            this.filteredSentCampaigns = this.sentCampaigns;
        } else {
            const filterText = this.campaignFilterText.toLowerCase();
            
            // Filter unsent campaigns
            this.filteredUnsentCampaigns = this.unsentCampaigns.filter(campaign => {
                // Search in message text
                if (campaign.messageText && campaign.messageText.toLowerCase().includes(filterText)) {
                    return true;
                }
                // Search in campaign name
                if (campaign.name && campaign.name.toLowerCase().includes(filterText)) {
                    return true;
                }
                // Search in description
                if (campaign.description && campaign.description.toLowerCase().includes(filterText)) {
                    return true;
                }
                return false;
            });
            
            // Filter sent campaigns
            this.filteredSentCampaigns = this.sentCampaigns.filter(campaign => {
                // Search in message text
                if (campaign.messageText && campaign.messageText.toLowerCase().includes(filterText)) {
                    return true;
                }
                // Search in campaign name
                if (campaign.name && campaign.name.toLowerCase().includes(filterText)) {
                    return true;
                }
                // Search in description
                if (campaign.description && campaign.description.toLowerCase().includes(filterText)) {
                    return true;
                }
                return false;
            });
        }
        
        // Apply sorting after filtering
        this.sortCampaigns();
    }
    
    // Clear filter
    clearFilter(): void {
        this.campaignFilterText = '';
        this.filterCampaigns();
    }
    
    // Sort campaigns by the selected field
    sortCampaigns(): void {
        const compareFunction = (a: SmsCampaignDto, b: SmsCampaignDto) => {
            let aValue: any;
            let bValue: any;
            
            if (this.sortField === 'creationTime') {
                aValue = moment(a.creationTime);
                bValue = moment(b.creationTime);
            } else {
                aValue = a[this.sortField];
                bValue = b[this.sortField];
            }
            
            if (aValue < bValue) {
                return this.sortOrder === 'asc' ? -1 : 1;
            }
            if (aValue > bValue) {
                return this.sortOrder === 'asc' ? 1 : -1;
            }
            return 0;
        };
        
        this.filteredUnsentCampaigns.sort(compareFunction);
        this.filteredSentCampaigns.sort(compareFunction);
    }
    
    // Toggle sort order for a field
    toggleSort(field: string): void {
        if (this.sortField === field) {
            // Toggle order if clicking the same field
            this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
        } else {
            // New field, default to descending for dates, ascending for others
            this.sortField = field;
            this.sortOrder = field === 'creationTime' ? 'desc' : 'asc';
        }
        this.sortCampaigns();
    }
    
    // Format date for display
    formatDate(date: moment.Moment | Date | string): string {
        if (!date) {
            return '';
        }
        return moment(date).format('MMM DD, YYYY h:mm A');
    }
    
    // Refresh campaigns manually
    refreshCampaigns(): void {
        this.loadUnsentCampaigns();
    }
    
    // Toggle auto-refresh
    toggleAutoRefresh(): void {
        this.autoRefreshEnabled = !this.autoRefreshEnabled;
        
        if (this.autoRefreshEnabled) {
            // Start auto-refresh
            this.startAutoRefresh();
        } else {
            // Stop auto-refresh
            this.stopAutoRefresh();
        }
    }
    
    // Start auto-refresh timer
    startAutoRefresh(): void {
        // Clear any existing interval
        this.stopAutoRefresh();
        
        // Set up new interval for 5 minutes (300000 ms)
        this.autoRefreshInterval = setInterval(() => {
            if (this.autoRefreshEnabled && !this.loadingCampaigns) {
                this.loadUnsentCampaigns();
            }
        }, 300000); // 5 minutes
    }
    
    // Stop auto-refresh timer
    stopAutoRefresh(): void {
        if (this.autoRefreshInterval) {
            clearInterval(this.autoRefreshInterval);
            this.autoRefreshInterval = null;
        }
    }
    
    // Clean up on component destroy
    ngOnDestroy(): void {
        this.stopAutoRefresh();
    }
}