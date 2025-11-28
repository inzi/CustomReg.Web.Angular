import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { RecipientFilterModalComponent } from '@app/main/event/texting/recipient-filter-modal/recipient-filter-modal.component';
import { 
    EmailCampaignsServiceProxy, 
    EmailCampaignDto, 
    EmailCampaignScheduleDto,
    EnumEmailAccountSettingType,
    EnumCampaignTypes,
    EmailType,
    EmailTemplateDto,
    RegistrantServiceProxy,
    EmailCampaignFilterDto,
    DemographicFilterOptionDto,
    FilterConditionDto,
    FilterOptionDto,
    EventServiceProxy
} from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment-timezone';
import { DateTime } from 'luxon';
import { TimezoneConversionService } from '@app/shared/services/timezone-conversion.service';

const EnumCampaignTypesDescriptions: { [key: number]: string } = {
    [0]: "Registration Abandonment Campaign",
    [1]: "Announcement Campaign"
};

@Component({
    selector: 'app-email-campaign',
    templateUrl: './email-campaigns.component.html',
    styleUrls: ['./email-campaigns.component.css'],
    animations: [appModuleAnimation()]
})
export class EmailCampaignComponent extends AppComponentBase implements OnInit {
    @ViewChild('filterModal', { static: false }) filterModal: RecipientFilterModalComponent;
    
    // Properties
    emailCampaigns: EmailCampaignDto[] = [];
    selectedCampaign: EmailCampaignDto = null;
    isEditMode = false;
    saving = false;
    loading = false;
    
    // For new schedule
    newSchedule: EmailCampaignScheduleDto = null;
    isAddingSchedule = false;
    
    // For editing schedule
    editingSchedule: EmailCampaignScheduleDto = null;
    isEditingSchedule = false;
    editingScheduleIndex: number = -1;
    
    // Validation states
    showCampaignNameValidation = false;
    showScheduleNameValidation = false;
    showEditScheduleNameValidation = false;
    showCampaignTypeValidation = false;
    showTemplateValidation = false;
    
    // Change tracking
    filterConfigurationChanged = false;
    
    // Email account types and campaign types
    emailAccountTypes = EnumEmailAccountSettingType;
    campaignTypes = EnumCampaignTypes;
    emailType = EmailType;
    campaignTypeValues = [EnumCampaignTypes.Abandonment];
    campaignTypeDescriptions: { [key: number]: string };
    
    // Custom email templates
    customEmailTemplates: EmailTemplateDto[] = [];
    loadingTemplates = false;
    
    // Demographic options for displaying question text
    demographicOptions: DemographicFilterOptionDto[] = [];
    
    // Filter options for displaying values as user-friendly names
    private filterOptions: { [filterType: string]: FilterOptionDto[] } = {};
    
    // Timezone properties
    eventTimezoneIANA: string = '';
    eventTimezoneDisplay: string = '';
    timezoneReady = false;
    
    // The event property is provided by the event module structure
    
    // Permission check
    readonly = !this.isGranted('Pages.Tenant.Event.Settings.EmailCampaigns.Edit');

    isNameValid(): boolean {
        const basicValidation = this.selectedCampaign && 
               this.selectedCampaign.name && 
               this.selectedCampaign.name.trim().length > 0 &&
               this.isCampaignTypeValid();
        
        // Enable save button if basic validation passes OR if filter configuration has changed
        return basicValidation || this.filterConfigurationChanged;
    }

    isCampaignTypeValid(): boolean {
        return this.selectedCampaign && 
               this.selectedCampaign.campaignType !== undefined && 
               this.selectedCampaign.campaignType !== null;
    }

    isScheduleNameValid(): boolean {
        if (this.isAddingSchedule) {
            return this.newSchedule && this.newSchedule.name && this.newSchedule.name.trim().length > 0 &&
                   this.isTemplateValid();
        } else if (this.isEditingSchedule) {
            return this.editingSchedule && this.editingSchedule.name && this.editingSchedule.name.trim().length > 0 &&
                   this.isTemplateValid();
        }
        return false;
    }

    get emailAccountTypeValues(): number[] {
        return Object.keys(EnumEmailAccountSettingType)
            .filter(key => !isNaN(Number(key)))
            .map(key => Number(key));
    }

    getCampaignTypeDescription(type: EnumCampaignTypes): string {
        switch (type) {
            case EnumCampaignTypes.Abandonment:
                return 'Registration Abandonment Campaign';
            case EnumCampaignTypes.Announcement:
                return 'Announcement Campaign';
            default:
                return '';
        }
    }

    getEmailAccountTypeDescription(type: EnumEmailAccountSettingType | null): string {
        if (type === null || type === undefined) {
            return this.l('Default');
        }
        return EnumEmailAccountSettingType[type] || this.l('Default');
    }

    constructor(
        injector: Injector,
        private _emailCampaignsService: EmailCampaignsServiceProxy,
        private _registrantService: RegistrantServiceProxy,
        private _eventService: EventServiceProxy,
        private _timezoneService: TimezoneConversionService
    ) {
        super(injector);
        this.campaignTypeDescriptions = EnumCampaignTypesDescriptions;
    }

    ngOnInit(): void {
        this.loadEmailCampaigns();
        this.loadCustomEmailTemplates();
        this.loadDemographicOptions();
        this.loadFilterOptions();
        this.loadEventTimezone();
    }

    loadEmailCampaigns(): void {
        this.loading = true;
        this._emailCampaignsService.getAll(this.event.id, undefined, 0, 1000)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                this.emailCampaigns = result.items.sort((a, b) => {
                    const nameA = (a.name || '').toLowerCase();
                    const nameB = (b.name || '').toLowerCase();
                    return nameA.localeCompare(nameB);
                });
                this.updateAvailableCampaignTypes();
            });
    }
    
    loadEventTimezone(): void {
        // Get event details to retrieve timezone
        this._eventService.getEvent(this.event.id)
            .subscribe(eventDetails => {
                if ((eventDetails as any).timeZoneId) {
                    this.eventTimezoneDisplay = (eventDetails as any).timeZoneId;
                    // Convert Windows timezone to IANA
                    this._timezoneService.convertToIANA((eventDetails as any).timeZoneId)
                        .subscribe(ianaTimezone => {
                            this.eventTimezoneIANA = ianaTimezone;
                            this.timezoneReady = true;
                            console.log('Event timezone converted:', (eventDetails as any).timeZoneId, '->', ianaTimezone);
                        });
                }
            });
    }

    // Fetch custom email templates from the server
    loadCustomEmailTemplates(): void {
        this.loadingTemplates = true;
        
        // Call the GetCustomEmailTemplates API
        this._registrantService.getCustomEmailTemplates(
            this.event.id,  // eventId
            0,              // skipCount
            1000            // maxResultCount
        ).pipe(
            finalize(() => {
                this.loadingTemplates = false;
                this.updateAvailableCampaignTypes();
            })
        ).subscribe(
            (result) => {
                this.customEmailTemplates = result.items || [];
                console.log('Loaded custom email templates:', this.customEmailTemplates);
            },
            (error) => {
                console.error('Error loading custom email templates:', error);
                this.notify.error(this.l('ErrorLoadingEmailTemplates'));
                this.customEmailTemplates = [];
            }
        );
    }
    
    updateAvailableCampaignTypes(): void {
        // Always include Abandonment campaign type
        this.campaignTypeValues = [EnumCampaignTypes.Abandonment];
        
        // Only include Announcement type if there are custom email templates available
        if (this.customEmailTemplates && this.customEmailTemplates.length > 0) {
            this.campaignTypeValues.push(EnumCampaignTypes.Announcement);
        }
    }
    
    isTemplateRequired(): boolean {
        if (!this.selectedCampaign) {
            return false;
        }
        
        // Announcement campaign type has value 1
        return this.selectedCampaign.campaignType === 1;
    }
    
    isTemplateValid(): boolean {
        if (!this.isTemplateRequired()) {
            return true;
        }
        
        // For schedules, check if EmailTemplateId is set
        if (this.isAddingSchedule) {
            return this.newSchedule && this.newSchedule.emailTemplateId != null;
        } else if (this.isEditingSchedule) {
            return this.editingSchedule && this.editingSchedule.emailTemplateId != null;
        }
        
        return true;
    }

    // Filter configuration methods
    openFilterConfiguration(): void {
        if (this.filterModal && this.selectedCampaign) {
            this.filterModal.show(this.selectedCampaign.filterConfiguration);
        }
    }

    onFilterConfigurationSaved(filterConfig: EmailCampaignFilterDto): void {
        if (this.selectedCampaign) {
            // Create a properly instantiated EmailCampaignFilterDto to ensure it has the toJSON method
            const properFilterConfig = new EmailCampaignFilterDto();
            properFilterConfig.logic = filterConfig.logic;
            
            // Create properly instantiated FilterConditionDto objects for each condition
            properFilterConfig.conditions = [];
            if (filterConfig.conditions && filterConfig.conditions.length > 0) {
                properFilterConfig.conditions = filterConfig.conditions.map(condition => {
                    const properCondition = new FilterConditionDto();
                    properCondition.filterType = condition.filterType;
                    properCondition.property = condition.property;
                    properCondition.operator = condition.operator;
                    properCondition.value = condition.value;
                    properCondition.values = condition.values;
                    properCondition.parameters = condition.parameters;
                    return properCondition;
                });
            }
            
            this.selectedCampaign.filterConfiguration = properFilterConfig;
            this.filterConfigurationChanged = true; // Mark that filter configuration has been modified
        }
    }

    getFilterSummary(): string {
        if (!this.selectedCampaign || 
            !this.selectedCampaign.filterConfiguration || 
            !this.selectedCampaign.filterConfiguration.conditions || 
            !this.selectedCampaign.filterConfiguration.conditions.length) {
            return this.l('NoFiltersConfigured');
        }
        
        const logic = this.selectedCampaign.filterConfiguration.logic === 0 ? 'AND' : 'OR';
        const logicText = logic === 'AND' ? this.l('AllFiltersMustBeTrue') : this.l('AnyFilterCanBeTrue');
        
        const conditionDescriptions = this.selectedCampaign.filterConfiguration.conditions.map(condition => {
            return this.getConditionDescription(condition);
        });
        
        return logicText + ':\n' + conditionDescriptions.map(desc => '• ' + desc).join('\n');
    }

    getConditionDescription(condition: any): string {
        if (!condition) {
            return this.l('InvalidCondition');
        }
        
        const filterTypeDisplay = this.getFilterTypeDisplayName(condition.filterType || '');
        const operatorDisplay = this.getOperatorDisplayName(condition.operator);
        
        // Special handling for Demographics to match the user's requested format
        if (condition.filterType === 'Demographics') {
            const questionText = this.getQuestionTextById(condition.parameters && condition.parameters.QuestionId ? condition.parameters.QuestionId : '');
            return `${filterTypeDisplay} ${operatorDisplay} "${condition.value || this.l('NoValue')}" ${this.l('ForQuestion')}: ${questionText}`;
        }
        
        const valueDisplay = this.getValueDisplayName(condition);
        
        return `${filterTypeDisplay} ${operatorDisplay} ${valueDisplay}`;
    }

    getFilterTypeDisplayName(filterType: string): string {
        const filterTypeMap: { [key: string]: string } = {
            'BalanceDue': this.l('BalanceDue'),
            'Package': this.l('RegistrationPackage'),
            'AccountType': this.l('AccountType'),
            'Demographics': this.l('DemographicQuestion'),
            'PaymentStatus': this.l('PaymentStatus'),
            'RegistrantStatus': this.l('RegistrantStatus'),
            'CompanyName': this.l('CompanyName'),
            'BoothStaff': this.l('BoothStaff'),
            'TotalPaid': this.l('TotalPaid'),
            'PromoCode': this.l('PromoCode'),
            'ProductSelection': this.l('ProductSelection')
        };
        return filterTypeMap[filterType] || filterType;
    }

    getOperatorDisplayName(operator: string | number): string {
        // Handle case where operator might be undefined/null
        if (operator === undefined || operator === null) {
            return '';
        }
        
        // Convert numeric enum values to string representation
        let operatorString: string;
        if (typeof operator === 'number') {
            // Map numeric enum values to string keys
            const operatorEnumMap: { [key: number]: string } = {
                0: 'Equals',
                1: 'NotEquals', 
                2: 'GreaterThan',
                3: 'LessThan',
                4: 'GreaterThanOrEqual',
                5: 'LessThanOrEqual',
                6: 'Contains',
                7: 'StartsWith',
                8: 'EndsWith',
                9: 'In',
                10: 'NotIn',
                11: 'Is',
                12: 'IsNot',
                13: 'MoreThan'
            };
            operatorString = operatorEnumMap[operator] || operator.toString();
        } else {
            operatorString = operator.toString();
        }
        
        const operatorMap: { [key: string]: string } = {
            'Equals': this.l('Equals').toLowerCase(),
            'NotEquals': this.l('DoesNotEqual').toLowerCase(),
            'GreaterThan': this.l('GreaterThan').toLowerCase(),
            'LessThan': this.l('LessThan').toLowerCase(),
            'MoreThan': this.l('MoreThan').toLowerCase(),
            'GreaterThanOrEqual': this.l('GreaterThanOrEqual').toLowerCase(),
            'LessThanOrEqual': this.l('LessThanOrEqual').toLowerCase(),
            'Contains': this.l('Contains').toLowerCase(),
            'StartsWith': this.l('StartsWith').toLowerCase(),
            'EndsWith': this.l('EndsWith').toLowerCase(),
            'In': this.l('In').toLowerCase(),
            'NotIn': this.l('NotIn').toLowerCase(),
            'Is': this.l('Is').toLowerCase(),
            'IsNot': this.l('IsNot').toLowerCase()
        };
        
        return operatorMap[operatorString] || operatorString.toLowerCase();
    }

    getValueDisplayName(condition: any): string {
        // Handle boolean values
        if (condition.filterType === 'BalanceDue' || condition.filterType === 'BoothStaff') {
            if (condition.value === 'true' || condition.value === true) {
                return this.l('Yes');
            } else if (condition.value === 'false' || condition.value === false) {
                return this.l('No');
            }
        }
        
        // Handle demographics - show question and answer with better formatting
        if (condition.filterType === 'Demographics') {
            const questionText = this.getQuestionTextById(condition.parameters && condition.parameters.QuestionId ? condition.parameters.QuestionId : '');
            
            // For Contains operator, show it as search text
            if (condition.operator === 'Contains') {
                return `"${condition.value || this.l('NoValue')}" ${this.l('ForQuestion')}: ${questionText}`;
            }
            
            // For Is/IsNot operators, show as answer selection
            return `"${condition.value || this.l('NoAnswer')}" ${this.l('ForQuestion')}: ${questionText}`;
        }
        
        // Handle Package filters - convert ID back to name for display
        if (condition.filterType === 'Package') {
            // For Contains operator, the value is already the package name (search text)
            if (condition.operator === 'Contains') {
                return `"${condition.value || this.l('NoValue')}"`;
            }
            
            // For Is/IsNot operators, the value is a package ID - convert to user-friendly name
            if (condition.value && this.filterOptions['Package']) {
                const packageOption = this.filterOptions['Package'].find(opt => opt.value === condition.value);
                if (packageOption && packageOption.label) {
                    return `"${packageOption.label}"`;
                }
            }
            return `"${condition.value || this.l('NoValue')}"`;
        }

        // Handle PromoCode filters - convert ID back to code for display
        if (condition.filterType === 'PromoCode') {
            // For Contains operator, the value is already the promo code (search text)
            if (condition.operator === 'Contains') {
                return `"${condition.value || this.l('NoValue')}"`;
            }
            
            // For Is/IsNot operators, the value is a promo code ID - convert to user-friendly code
            if (condition.value && this.filterOptions['PromoCode']) {
                const promoCodeOption = this.filterOptions['PromoCode'].find(opt => opt.value === condition.value);
                if (promoCodeOption && promoCodeOption.label) {
                    return `"${promoCodeOption.label}"`;
                }
            }
            return `"${condition.value || this.l('NoValue')}"`;
        }

        // Handle ProductSelection filters - convert ID back to selection name for display
        if (condition.filterType === 'ProductSelection') {
            // For Contains operator, the value is already the selection/product name (search text)
            if (condition.operator === 'Contains') {
                return `"${condition.value || this.l('NoValue')}"`;
            }
            
            // For Is/IsNot operators, the value is a selection ID - convert to user-friendly name
            if (condition.value && this.filterOptions['ProductSelection']) {
                const selectionOption = this.filterOptions['ProductSelection'].find(opt => opt.value === condition.value);
                if (selectionOption && selectionOption.label) {
                    return `"${selectionOption.label}"`;
                }
            }
            return `"${condition.value || this.l('NoValue')}"`;
        }

        // Handle other filter types that use dropdown options
        if (condition.filterType && this.filterOptions[condition.filterType] && condition.value) {
            const option = this.filterOptions[condition.filterType].find(opt => opt.value === condition.value);
            if (option && option.label) {
                return `"${option.label}"`;
            }
        }
        
        // Handle currency values
        if (condition.filterType === 'TotalPaid' && condition.value) {
            return `$${condition.value}`;
        }
        
        // Handle regular string/dropdown values
        if (condition.value) {
            return `"${condition.value}"`;
        }
        
        return this.l('NoValue');
    }

    private getQuestionTextById(questionId: string): string {
        // Find the question text from loaded demographic options
        if (!questionId) {
            return this.l('UnknownQuestion');
        }
        
        const demographicOption = this.demographicOptions.find(demo => demo.questionId === questionId);
        if (demographicOption && demographicOption.questionText) {
            return demographicOption.questionText;
        }
        
        // Fallback to showing the ID if question text not found
        return `${this.l('Question')} ${questionId}`;
    }

    // Handle SendImmediately checkbox change for new schedule
    onSendImmediatelyChanged(): void {
        if (this.newSchedule && this.newSchedule.sendImmediately) {
            this.clearScheduleTimingFields(this.newSchedule);
        }
    }

    // Handle SendImmediately checkbox change for editing schedule
    onEditSendImmediatelyChanged(): void {
        if (this.editingSchedule && this.editingSchedule.sendImmediately) {
            this.clearScheduleTimingFields(this.editingSchedule);
        }
    }

    // Clear all timing fields except SendImmediately
    private clearScheduleTimingFields(schedule: EmailCampaignScheduleDto): void {
        schedule.hoursAfterLastActivity = null;
        schedule.hoursAfterEventEnd = null;
        schedule.hoursBeforeEventStart = null;
        schedule.hoursBeforeEventEnd = null;
        schedule.sendAfter = null;
        schedule.sendBefore = null;
    }

    // Convert from event timezone to UTC for database storage
    private convertToUtc(date: moment.Moment): moment.Moment {
        if (!date) return null;
        
        // If we have IANA timezone, use it to properly convert
        if (this.timezoneReady && this.eventTimezoneIANA) {
            // Create a moment in the event's timezone and convert to UTC
            const dateStr = moment(date).format('YYYY-MM-DD HH:mm');
            return moment.tz(dateStr, this.eventTimezoneIANA).utc();
        }
        
        // Fallback to treating input as browser local time
        console.warn('Event timezone not ready, using browser local timezone');
        return moment(date).utc();
    }

    // Convert UTC date from database to event timezone for display
    private convertFromUtc(date: moment.Moment): moment.Moment {
        if (!date) return null;
        
        // ASP.NET Zero already converts from UTC to user's timezone
        // So the date we receive is already in the user's timezone
        // We just need to return it as-is
        return moment(date);
    }
    
    selectCampaign(campaign: EmailCampaignDto): void {
        // Cancel any open schedule forms
        if (this.isAddingSchedule || this.isEditingSchedule) {
            this.isAddingSchedule = false;
            this.isEditingSchedule = false;
            this.newSchedule = null;
            this.editingSchedule = null;
            this.editingScheduleIndex = -1;
        }

        // Reset validation states when selecting a different campaign
        this.showCampaignNameValidation = false;
        this.showScheduleNameValidation = false;
        this.showEditScheduleNameValidation = false;
        this.showCampaignTypeValidation = false;
        this.showTemplateValidation = false;
        
        // Reset change tracking
        this.filterConfigurationChanged = false;
        
        this.selectedCampaign = campaign;
        this.isEditMode = false;
    }

    createCampaign(): void {
        // Cancel any open schedule forms
        this.isAddingSchedule = false;
        this.isEditingSchedule = false;
        this.newSchedule = null;
        this.editingSchedule = null;
        this.editingScheduleIndex = -1;

        // Reset validation states
        this.showCampaignNameValidation = false;
        this.showScheduleNameValidation = false;
        this.showEditScheduleNameValidation = false;
        this.showCampaignTypeValidation = false;
        this.showTemplateValidation = false;

        // Reset change tracking
        this.filterConfigurationChanged = false;

        this.selectedCampaign = new EmailCampaignDto();
        this.selectedCampaign.schedules = [];
        this.selectedCampaign.tenantId = this.appSession.tenant.id;
        this.selectedCampaign.eventId = this.event.id;
        this.selectedCampaign.campaignType = undefined;
        this.selectedCampaign.enumEmailAccountSettingType = null;
        this.selectedCampaign.isEnabled = false; // Initialize as disabled by default
        
        // Create properly instantiated filter configuration
        const newFilterConfig = new EmailCampaignFilterDto();
        newFilterConfig.conditions = [];
        newFilterConfig.logic = 0; // FilterLogic.And - using numeric value for ASP.NET Zero v7 compatibility
        this.selectedCampaign.filterConfiguration = newFilterConfig;
        
        this.isEditMode = true;
    }

    editCampaign(): void {
        this.isEditMode = true;
    }

    cancelEdit(): void {
        // Cancel any open schedule forms
        this.isAddingSchedule = false;
        this.isEditingSchedule = false;
        this.newSchedule = null;
        this.editingSchedule = null;
        this.editingScheduleIndex = -1;

        // Reset validation states
        this.showCampaignNameValidation = false;
        this.showScheduleNameValidation = false;
        this.showEditScheduleNameValidation = false;
        this.showCampaignTypeValidation = false;
        this.showTemplateValidation = false;

        // Reset change tracking
        this.filterConfigurationChanged = false;

        if (this.selectedCampaign.id) {
            // Reload the campaign if it exists
            this.getCampaign(this.selectedCampaign.id);
            this.isEditMode = false;
        } else {
            // If it's a new campaign, go back to the first one or null
            this.selectedCampaign = this.emailCampaigns.length > 0 ? this.emailCampaigns[0] : null;
            this.isEditMode = false;
        }
    }

    getCampaign(id: string): void {
        this.loading = true;
        this._emailCampaignsService.getEmailCampaign(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                this.selectedCampaign = result;
            });
    }

    saveCampaign(): void {
        // Close any open schedule forms
        this.isAddingSchedule = false;
        this.isEditingSchedule = false;
        this.newSchedule = null;
        this.editingSchedule = null;
        this.editingScheduleIndex = -1;

        // Reset validation states
        this.showCampaignNameValidation = false;
        this.showScheduleNameValidation = false;
        this.showEditScheduleNameValidation = false;
        this.showCampaignTypeValidation = false;
        this.showTemplateValidation = false;

        // Don't convert to UTC - ASP.NET Zero will handle timezone conversion
        if (this.selectedCampaign.schedules) {
            this.selectedCampaign.schedules.forEach(schedule => {
                if (schedule.sendAfter) {
                    const sendAfterValue = schedule.sendAfter;
                    if (typeof sendAfterValue === 'string') {
                        schedule.sendAfter = DateTime.fromISO(sendAfterValue);
                    } else if (sendAfterValue instanceof DateTime) {
                        schedule.sendAfter = sendAfterValue;
                    } else {
                        schedule.sendAfter = DateTime.fromJSDate(moment(sendAfterValue).toDate());
                    }
                }
                if (schedule.sendBefore) {
                    const sendBeforeValue = schedule.sendBefore;
                    if (typeof sendBeforeValue === 'string') {
                        schedule.sendBefore = DateTime.fromISO(sendBeforeValue);
                    } else if (sendBeforeValue instanceof DateTime) {
                        schedule.sendBefore = sendBeforeValue;
                    } else {
                        schedule.sendBefore = DateTime.fromJSDate(moment(sendBeforeValue).toDate());
                    }
                }
            });
        }

        this.saving = true;
        this._emailCampaignsService.putEmailCampaign(this.selectedCampaign)
            .pipe(finalize(() => this.saving = false))
            .subscribe(result => {
                this.notify.success(this.l('SavedSuccessfully'));
                this.selectedCampaign = result;
                this.isEditMode = false;
                this.filterConfigurationChanged = false;
                this.loadEmailCampaigns();
            });
    }

    deleteCampaign(campaign: EmailCampaignDto): void {
        this.message.confirm(
            this.l('AreYouSure'),
            this.l('AreYouSureYouWantToDelete'),
            (isConfirmed) => {
                if (isConfirmed) {
                    // Cancel any open schedule forms
                    this.isAddingSchedule = false;
                    this.isEditingSchedule = false;
                    this.newSchedule = null;
                    this.editingSchedule = null;
                    this.editingScheduleIndex = -1;

                    // Reset validation states
                    this.showCampaignNameValidation = false;
                    this.showScheduleNameValidation = false;
                    this.showEditScheduleNameValidation = false;
                    this.showCampaignTypeValidation = false;
                    this.showTemplateValidation = false;

                    // Cancel edit mode if the deleted campaign is being edited
                    if (this.selectedCampaign && this.selectedCampaign.id === campaign.id) {
                        this.isEditMode = false;
                    }

                    this._emailCampaignsService.deleteEmailCampaign(campaign.id)
                        .subscribe(() => {
                            this.notify.success(this.l('SuccessfullyDeleted'));
                            this.loadEmailCampaigns();
                            // If the deleted campaign was selected, clear the selection. Stops it from displaying details of a deleted campaign if there are no other campaigns.
                            if (this.selectedCampaign && this.selectedCampaign.id === campaign.id) {
                                this.selectedCampaign = null;
                            }
                        });
                }
            }
        );
    }

    // Schedule methods
    addSchedule(): void {
        this.newSchedule = new EmailCampaignScheduleDto();
        this.newSchedule.emailTemplateId = null; // Explicitly set to null to select the "SelectEmailTemplate" option
        this.newSchedule.sendImmediately = false; // Initialize SendImmediately
        this.isAddingSchedule = true;
        this.isEditingSchedule = false; // Ensure edit mode is off
    }

    saveSchedule(): void {
        if (!this.selectedCampaign.schedules) {
            this.selectedCampaign.schedules = [];
        }
        
        // For Announcement campaign type, set the EmailType to CustomEmail (16)
        if (this.selectedCampaign.campaignType === 1) { // EnumCampaignTypes.Announcement = 1
            // The EmailTemplateId should already be set from the dropdown
            // Just need to ensure template is valid
            if (!this.isTemplateValid()) {
                this.showTemplateValidation = true;
                return;
            }
        }

        // Reinterpret datetime-local values as event timezone times and convert to UTC
        if (this.newSchedule.sendAfter) {
            // The datetime-local value is a string like "2025-08-03T02:00"
            // We need to extract just the date and time parts without timezone interpretation
            const localValue = this.newSchedule.sendAfter as any;
            let dateTimeStr: string;
            
            if (typeof localValue === 'string') {
                // If it's already a string from datetime-local, just remove the 'T'
                dateTimeStr = localValue.replace('T', ' ');
            } else {
                // If it's a moment/date object, format it
                dateTimeStr = moment(localValue).format('YYYY-MM-DD HH:mm');
            }
            
            if (this.timezoneReady && this.eventTimezoneIANA) {
                // Reinterpret the date/time as being in the event timezone and convert to UTC
                const eventTime = moment.tz(dateTimeStr, 'YYYY-MM-DD HH:mm', this.eventTimezoneIANA);
                // Send as UTC string to bypass ASP.NET Zero's timezone conversion
                this.newSchedule.sendAfter = eventTime.utc().format('YYYY-MM-DDTHH:mm:ss') + 'Z' as any;
            } else {
                const sendAfterValue = this.newSchedule.sendAfter;
                if (typeof sendAfterValue === 'string') {
                    this.newSchedule.sendAfter = DateTime.fromISO(sendAfterValue);
                } else if (sendAfterValue instanceof DateTime) {
                    this.newSchedule.sendAfter = sendAfterValue;
                } else {
                    this.newSchedule.sendAfter = DateTime.fromJSDate(moment(sendAfterValue).toDate());
                }
            }
        }
        if (this.newSchedule.sendBefore) {
            // The datetime-local value is a string like "2025-08-03T02:00"
            // We need to extract just the date and time parts without timezone interpretation
            const localValue = this.newSchedule.sendBefore as any;
            let dateTimeStr: string;
            
            if (typeof localValue === 'string') {
                // If it's already a string from datetime-local, just remove the 'T'
                dateTimeStr = localValue.replace('T', ' ');
            } else {
                // If it's a moment/date object, format it
                dateTimeStr = moment(localValue).format('YYYY-MM-DD HH:mm');
            }
            
            if (this.timezoneReady && this.eventTimezoneIANA) {
                // Reinterpret the date/time as being in the event timezone and convert to UTC
                const eventTime = moment.tz(dateTimeStr, 'YYYY-MM-DD HH:mm', this.eventTimezoneIANA);
                // Send as UTC string to bypass ASP.NET Zero's timezone conversion
                this.newSchedule.sendBefore = eventTime.utc().format('YYYY-MM-DDTHH:mm:ss') + 'Z' as any;
            } else {
                const sendBeforeValue = this.newSchedule.sendBefore;
                if (typeof sendBeforeValue === 'string') {
                    this.newSchedule.sendBefore = DateTime.fromISO(sendBeforeValue);
                } else if (sendBeforeValue instanceof DateTime) {
                    this.newSchedule.sendBefore = sendBeforeValue;
                } else {
                    this.newSchedule.sendBefore = DateTime.fromJSDate(moment(sendBeforeValue).toDate());
                }
            }
        }
        
        // Assign a temporary GUID to the new schedule to avoid tracking conflicts
        this.newSchedule.id = this.generateGuid();
        this.selectedCampaign.schedules.push(this.newSchedule);
        this.isAddingSchedule = false;
        this.newSchedule = null;
        this.showScheduleNameValidation = false;
        this.showTemplateValidation = false;
    }

    // Helper method to generate a GUID
    private generateGuid(): string {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            const r = Math.random() * 16 | 0,
                v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }

    cancelAddSchedule(): void {
        this.isAddingSchedule = false;
        this.newSchedule = null;
        this.showScheduleNameValidation = false;
        this.showTemplateValidation = false;
    }

    // Edit schedule methods
    editSchedule(schedule: EmailCampaignScheduleDto): void {
        // Create a deep copy to avoid direct reference modification
        // But we need to create a proper EmailCampaignScheduleDto object, not just a plain object
        this.editingSchedule = new EmailCampaignScheduleDto();
        
        // Copy all properties from the original schedule
        this.editingSchedule.id = schedule.id;
        this.editingSchedule.name = schedule.name;
        this.editingSchedule.description = schedule.description;
        this.editingSchedule.hoursAfterLastActivity = schedule.hoursAfterLastActivity;
        this.editingSchedule.hoursAfterEventEnd = schedule.hoursAfterEventEnd;
        this.editingSchedule.hoursBeforeEventStart = schedule.hoursBeforeEventStart;
        this.editingSchedule.hoursBeforeEventEnd = schedule.hoursBeforeEventEnd;
        
        // Convert dates for datetime-local input
        if (schedule.sendAfter) {
            const convertedDate = this.convertFromUtc(moment(schedule.sendAfter));
            // Format for datetime-local input: YYYY-MM-DDTHH:mm
            this.editingSchedule.sendAfter = convertedDate.format('YYYY-MM-DDTHH:mm') as any;
        } else {
            this.editingSchedule.sendAfter = null;
        }
        
        if (schedule.sendBefore) {
            const convertedDate = this.convertFromUtc(moment(schedule.sendBefore));
            // Format for datetime-local input: YYYY-MM-DDTHH:mm
            this.editingSchedule.sendBefore = convertedDate.format('YYYY-MM-DDTHH:mm') as any;
        } else {
            this.editingSchedule.sendBefore = null;
        }
        
        this.editingSchedule.sendImmediately = schedule.sendImmediately || false;
        this.editingSchedule.emailTemplateId = schedule.emailTemplateId;
        this.editingSchedule.metadataJson = schedule.metadataJson;
        
        this.editingScheduleIndex = this.selectedCampaign.schedules.findIndex(s => s.id === schedule.id);
        this.isEditingSchedule = true;
        this.isAddingSchedule = false; // Ensure add mode is off
    }

    updateSchedule(): void {
        if (this.editingScheduleIndex !== -1) {
            // For Announcement campaign type, validate template selection
            if (this.selectedCampaign.campaignType === 1) { // EnumCampaignTypes.Announcement = 1
                if (!this.isTemplateValid()) {
                    this.showTemplateValidation = true;
                    return;
                }
            }

            // Reinterpret datetime-local values as event timezone times and convert to UTC
            if (this.editingSchedule.sendAfter) {
                // The datetime-local value is a string like "2025-08-03T02:00"
                // We need to extract just the date and time parts without timezone interpretation
                const localValue = this.editingSchedule.sendAfter as any;
                let dateTimeStr: string;
                
                if (typeof localValue === 'string') {
                    // If it's already a string from datetime-local, just remove the 'T'
                    dateTimeStr = localValue.replace('T', ' ');
                } else {
                    // If it's a moment/date object, format it
                    dateTimeStr = moment(localValue).format('YYYY-MM-DD HH:mm');
                }
                
                if (this.timezoneReady && this.eventTimezoneIANA) {
                    // Reinterpret the date/time as being in the event timezone and convert to UTC
                    const eventTime = moment.tz(dateTimeStr, 'YYYY-MM-DD HH:mm', this.eventTimezoneIANA);
                    // Send as UTC string to bypass ASP.NET Zero's timezone conversion
                    this.editingSchedule.sendAfter = eventTime.utc().format('YYYY-MM-DDTHH:mm:ss') + 'Z' as any;
                } else {
                    const sendAfterValue = this.editingSchedule.sendAfter;
                    if (typeof sendAfterValue === 'string') {
                        this.editingSchedule.sendAfter = DateTime.fromISO(sendAfterValue);
                    } else if (sendAfterValue instanceof DateTime) {
                        this.editingSchedule.sendAfter = sendAfterValue;
                    } else {
                        this.editingSchedule.sendAfter = DateTime.fromJSDate(moment(sendAfterValue).toDate());
                    }
                }
            }
            if (this.editingSchedule.sendBefore) {
                // The datetime-local value is a string like "2025-08-03T02:00"
                // We need to extract just the date and time parts without timezone interpretation
                const localValue = this.editingSchedule.sendBefore as any;
                let dateTimeStr: string;
                
                if (typeof localValue === 'string') {
                    // If it's already a string from datetime-local, just remove the 'T'
                    dateTimeStr = localValue.replace('T', ' ');
                } else {
                    // If it's a moment/date object, format it
                    dateTimeStr = moment(localValue).format('YYYY-MM-DD HH:mm');
                }
                
                if (this.timezoneReady && this.eventTimezoneIANA) {
                    // Reinterpret the date/time as being in the event timezone and convert to UTC
                    const eventTime = moment.tz(dateTimeStr, 'YYYY-MM-DD HH:mm', this.eventTimezoneIANA);
                    // Send as UTC string to bypass ASP.NET Zero's timezone conversion
                    this.editingSchedule.sendBefore = eventTime.utc().format('YYYY-MM-DDTHH:mm:ss') + 'Z' as any;
                } else {
                    const sendBeforeValue = this.editingSchedule.sendBefore;
                    if (typeof sendBeforeValue === 'string') {
                        this.editingSchedule.sendBefore = DateTime.fromISO(sendBeforeValue);
                    } else if (sendBeforeValue instanceof DateTime) {
                        this.editingSchedule.sendBefore = sendBeforeValue;
                    } else {
                        this.editingSchedule.sendBefore = DateTime.fromJSDate(moment(sendBeforeValue).toDate());
                    }
                }
            }
            
            // Update the schedule in the array
            this.selectedCampaign.schedules[this.editingScheduleIndex] = this.editingSchedule;
            this.isEditingSchedule = false;
            this.editingSchedule = null;
            this.editingScheduleIndex = -1;
            this.showEditScheduleNameValidation = false;
            this.showTemplateValidation = false;
        }
    }

    cancelEditSchedule(): void {
        this.isEditingSchedule = false;
        this.editingSchedule = null;
        this.editingScheduleIndex = -1;
        this.showEditScheduleNameValidation = false;
    }

    deleteSchedule(schedule: EmailCampaignScheduleDto): void {
        this.message.confirm(
            this.l('AreYouSure'),
            this.l('AreYouSureYouWantToDelete'),
            (isConfirmed) => {
                if (isConfirmed) {
                    const index = this.selectedCampaign.schedules.findIndex(s => s.id === schedule.id);
                    if (index !== -1) {
                        this.selectedCampaign.schedules.splice(index, 1);
                    }
                }
            }
        );
    }

    // Load demographic options for displaying question text in filter summaries
    loadDemographicOptions(): void {
        (this._emailCampaignsService as any).getDemographicOptions(this.event.id)
            .subscribe(
                (result) => {
                    this.demographicOptions = result || [];
                    console.log('Loaded demographic options:', this.demographicOptions);
                },
                (error) => {
                    console.error('Error loading demographic options:', error);
                    this.demographicOptions = [];
                }
            );
    }

    // Load filter options for converting IDs to user-friendly names in display
    loadFilterOptions(): void {
        if (!this.event || !this.event.id) {
            return;
        }

        // Load Package options for converting IDs to names
        (this._emailCampaignsService as any).getPackageOptions(this.event.id)
            .subscribe(
                (result) => {
                    this.filterOptions['Package'] = result || [];
                },
                (error) => {
                    console.error('Error loading Package options:', error);
                    this.filterOptions['Package'] = [];
                }
            );

        // Load Account Type options
        (this._emailCampaignsService as any).getAccountTypeOptions(this.event.id)
            .subscribe(
                (result) => {
                    this.filterOptions['AccountType'] = result || [];
                },
                (error) => {
                    console.error('Error loading Account Type options:', error);
                    this.filterOptions['AccountType'] = [];
                }
            );

        // Load other filter options as needed
        (this._emailCampaignsService as any).getPaymentStatusOptions()
            .subscribe(
                (result) => {
                    this.filterOptions['PaymentStatus'] = result || [];
                },
                (error) => {
                    console.error('Error loading Payment Status options:', error);
                    this.filterOptions['PaymentStatus'] = [];
                }
            );

        (this._emailCampaignsService as any).getRegistrantStatusOptions()
            .subscribe(
                (result) => {
                    this.filterOptions['RegistrantStatus'] = result || [];
                },
                (error) => {
                    console.error('Error loading Registrant Status options:', error);
                    this.filterOptions['RegistrantStatus'] = [];
                }
            );

        // Load PromoCode options using EventService directly
        this._eventService.getPromoCodes(this.event.id)
            .subscribe(
                (result) => {
                    this.filterOptions['PromoCode'] = result.items.map(promo => {
                        const option = new FilterOptionDto();
                        option.value = promo.id;
                        option.label = promo.code;
                        option.description = promo.description || `Promo code: ${promo.code}`;
                        return option;
                    }) || [];
                },
                (error) => {
                    console.error('Error loading PromoCode options:', error);
                    this.filterOptions['PromoCode'] = [];
                }
            );

        // Load ProductSelection options using EventService directly
        this._eventService.getSelectionsInventory(this.event.id)
            .subscribe(
                (result) => {
                    this.filterOptions['ProductSelection'] = result.items.map(selection => {
                        // Use the first product's name as the main label
                        const primaryName = selection.products && selection.products.length > 0 
                            ? selection.products[0].name 
                            : 'Unnamed Selection';
                        
                        // Add product count if there are multiple products
                        const label = selection.productsCount > 1 
                            ? `${primaryName} (${selection.productsCount} products)`
                            : primaryName;

                        const option = new FilterOptionDto();
                        option.value = selection.id;
                        option.label = label;
                        option.description = `Selection with ${selection.productsCount} product(s)`;
                        return option;
                    }) || [];
                },
                (error) => {
                    console.error('Error loading ProductSelection options:', error);
                    this.filterOptions['ProductSelection'] = [];
                }
            );
    }
    
    // Helper method to get timezone label for display
    getTimezoneLabel(): string {
        if (this.timezoneReady && this.eventTimezoneDisplay) {
            return ` (${this.eventTimezoneDisplay})`;
        }
        return ' (Browser Time)';
    }
    
    // Format datetime for display with timezone
    formatDateTimeWithTimezone(date: moment.Moment): string {
        if (!date) return '';
        
        if (this.timezoneReady && this.eventTimezoneIANA) {
            // Show in event timezone
            const eventTime = moment.tz(moment.utc(date).format('YYYY-MM-DD HH:mm'), 'UTC').tz(this.eventTimezoneIANA);
            return eventTime.format('L LT') + ' ' + this.eventTimezoneDisplay;
        }
        
        // Fallback to local time
        return moment(date).local().format('L LT') + ' (Local Time)';
    }
    
    // Format schedule date for display
    formatScheduleDate(date: moment.Moment | string): string {
        if (!date) return '';
        
        // The date in the schedule is stored as UTC in the database
        const utcMoment = moment.utc(date);
        
        if (this.timezoneReady && this.eventTimezoneIANA) {
            // Convert to event timezone for display
            const eventTime = utcMoment.tz(this.eventTimezoneIANA);
            return eventTime.format('L LT');
        }
        
        // Fallback to local time
        return utcMoment.local().format('L LT');
    }
} 