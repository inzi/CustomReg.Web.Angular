import { Component, EventEmitter, Input, OnInit, Output, Injector } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { 
    SmsCampaignFilterDto, 
    FilterConditionDto, 
    FilterLogicType,
    FilterLogic,
    FilterOperator,
    SmsCampaignsServiceProxy,
    EmailCampaignsServiceProxy,
    EmailCampaignFilterDto,
    FilterTypeMetadataDto,
    FilterOptionDto,
    EventServiceProxy
} from '@shared/service-proxies/service-proxies';

@Component({
    selector: 'app-recipient-filter',
    templateUrl: './recipient-filter.component.html',
    styleUrls: ['./recipient-filter.component.css']
})
export class RecipientFilterComponent extends AppComponentBase implements OnInit {
    
    @Input() filterConfiguration: SmsCampaignFilterDto;
    @Input() eventId: number;
    @Output() filterChanged = new EventEmitter<SmsCampaignFilterDto>();
    
    availableFilterTypes: FilterTypeMetadataDto[] = [];
    availableOptions: { [filterType: string]: FilterOptionDto[] } = {};
    demographicOptions: any[] = []; // TODO: Update to DemographicFilterOptionDto[] after service proxy generation
    loading = false;
    testing = false;
    testResults: any = null;
    isInitializing = false;
    
    // Common operators mapping
    operatorLabels = {
        0: 'Equals',
        1: 'Not Equals',
        2: 'Greater Than',
        3: 'Less Than',
        4: 'Greater Than Or Equal',
        5: 'Less Than Or Equal',
        6: 'Contains',
        7: 'Starts With',
        8: 'Ends With',
        9: 'In',
        10: 'Not In'
    };
    
    constructor(
        injector: Injector,
        private _smsCampaignService: SmsCampaignsServiceProxy,
        private _emailCampaignService: EmailCampaignsServiceProxy,
        private _eventService: EventServiceProxy
    ) { 
        super(injector);
    }

    ngOnInit(): void {
        this.isInitializing = true;

        if (!this.filterConfiguration) {
            this.filterConfiguration = new SmsCampaignFilterDto();
            this.filterConfiguration.conditions = [];
            this.filterConfiguration.logicType = FilterLogicType.And;
        }

        if (!this.filterConfiguration.conditions) {
            this.filterConfiguration.conditions = [];
        }

        // Load available filter types
        this.loadFilterTypes();

        // Allow a brief delay for Angular binding to complete, then disable initializing flag
        setTimeout(() => {
            this.isInitializing = false;
        }, 100);
    }

    loadFilterTypes(): void {
        if (!this.eventId) return;
        
        this.loading = true;
        this._smsCampaignService.getAvailableFilterTypes(this.eventId)
            .subscribe(
                (result) => {
                    this.availableFilterTypes = result;
                    this.loading = false;
                    
                    // Load options for existing conditions
                    this.filterConfiguration.conditions.forEach(condition => {
                        if (condition.filterType) {
                            this.loadFilterOptions(condition.filterType);
                        }
                    });
                },
                () => {
                    this.loading = false;
                }
            );
    }
    
    loadFilterOptions(filterType: string): void {
        const metadata = this.availableFilterTypes.find(ft => ft.type === filterType);
        if (!metadata || !metadata.optionsEndpoint) return;

        // Call the appropriate endpoint based on filter type
        switch (filterType) {
            case 'Package':
                (this._emailCampaignService as any).getPackageOptions(this.eventId).subscribe(
                    (result) => this.availableOptions[filterType] = result
                );
                break;
            case 'AccountType':
                (this._emailCampaignService as any).getAccountTypeOptions(this.eventId).subscribe(
                    (result) => this.availableOptions[filterType] = result
                );
                break;
            case 'PaymentStatus':
                (this._emailCampaignService as any).getPaymentStatusOptions().subscribe(
                    (result) => this.availableOptions[filterType] = result
                );
                break;
            case 'RegistrantStatus':
                (this._emailCampaignService as any).getRegistrantStatusOptions().subscribe(
                    (result) => this.availableOptions[filterType] = result
                );
                break;
            case 'Demographics':
                (this._emailCampaignService as any).getDemographicOptions(this.eventId).subscribe(
                    (result) => this.demographicOptions = result
                );
                break;
            case 'PromoCode':
                // Use EventService GetPromoCodes directly
                this._eventService.getPromoCodes(this.eventId).subscribe(
                    (result) => {
                        this.availableOptions[filterType] = result.items.map(promo => {
                            const option = new FilterOptionDto();
                            option.value = promo.id;
                            option.label = promo.code;
                            option.description = promo.description || `Promo code: ${promo.code}`;
                            return option;
                        });
                    },
                    (error) => {
                        console.error('Error loading PromoCode options:', error);
                        this.availableOptions[filterType] = [];
                    }
                );
                break;
            case 'ProductSelection':
                // Use EventService GetSelectionsInventory directly
                this._eventService.getSelectionsInventory(this.eventId).subscribe(
                    (result) => {
                        // Flatten the inventory items to individual products
                        const productOptions: FilterOptionDto[] = [];
                        
                        result.items.forEach(selection => {
                            if (selection.products && selection.products.length > 0) {
                                selection.products.forEach(product => {
                                    const option = new FilterOptionDto();
                                    option.value = product.id; // Use product ID, not inventory ID
                                    option.label = product.name;
                                    option.description = product.description || `Product: ${product.name}`;
                                    productOptions.push(option);
                                });
                            }
                        });
                        
                        this.availableOptions[filterType] = productOptions;
                    },
                    (error) => {
                        console.error('Error loading ProductSelection options:', error);
                        this.availableOptions[filterType] = [];
                    }
                );
                break;
        }
    }

    addCondition(): void {
        const condition = new FilterConditionDto();
        condition.filterType = ''; // Ensure placeholder shows
        condition.operator = '' as any; // Ensure "Select Operator" placeholder shows
        condition.value = '';
        condition.parameters = {};
        
        if (!this.filterConfiguration.conditions) {
            this.filterConfiguration.conditions = [];
        }
        
        this.filterConfiguration.conditions.push(condition);
        this.emitChange();
    }

    removeCondition(index: number): void {
        this.filterConfiguration.conditions.splice(index, 1);
        this.emitChange();
    }

    onConditionChange(): void {
        this.emitChange();
    }
    
    onFilterTypeChange(condition: FilterConditionDto): void {
        // Don't reset values during initial component loading
        if (this.isInitializing) {
            // Load options for this filter type but don't reset values
            if (condition.filterType) {
                this.loadFilterOptions(condition.filterType);
            }
            return;
        }

        // Only reset values if this is a new condition (no existing value)
        const shouldReset = !condition.value || condition.value === '';

        if (shouldReset) {
            // Reset operator and value only for new/empty conditions
            condition.operator = FilterOperator.Equals;
            condition.value = '';
            condition.parameters = {};
        }

        // Load options for this filter type
        if (condition.filterType) {
            this.loadFilterOptions(condition.filterType);
        }

        this.emitChange();
    }
    
    onOperatorChange(condition: FilterConditionDto): void {
        // Only clear value when switching between incompatible operator types
        // (e.g., single value operators vs multi-value operators)
        const needsArray = condition.operator === FilterOperator.In || condition.operator === FilterOperator.NotIn;
        const hasArray = condition.values && condition.values.length > 0;
        const hasSingleValue = condition.value !== undefined && condition.value !== '';

        if (needsArray && !hasArray) {
            // Switching to array operator but don't have array values
            condition.value = undefined;
            condition.values = [];
        } else if (!needsArray && !hasSingleValue) {
            // Switching to single value operator but don't have single value
            condition.values = undefined;
            if (!condition.value) {
                condition.value = '';
            }
        }

        this.emitChange();
    }
    
    onDemographicQuestionChange(condition: FilterConditionDto): void {
        // Only clear value if it's not valid for the new question
        // This preserves user input when the same answer exists across questions
        const currentValue = condition.value;
        if (currentValue) {
            const questionId = condition.parameters.QuestionId;
            const questionOptions = this.getDemographicQuestionOptions(questionId);
            const isValidValue = questionOptions.some(opt => opt.value === currentValue);

            if (!isValidValue) {
                condition.value = undefined;
            }
        }

        this.emitChange();
    }

    clearAllFilters(): void {
        this.filterConfiguration.conditions = [];
        this.emitChange();
    }

    private emitChange(): void {
        this.filterChanged.emit(this.filterConfiguration);
    }

    getAvailableOperators(condition: FilterConditionDto): number[] {
        if (!condition || !condition.filterType) {
            return [];
        }
        const metadata = this.getSelectedFilterMetadata(condition);
        const stringOperators = metadata && metadata.supportedOperators ? metadata.supportedOperators : [];

        // Convert string operators to numeric enum values
        const operatorMap = {
            'Equals': 0, 'NotEquals': 1, 'GreaterThan': 2, 'LessThan': 3,
            'GreaterThanOrEqual': 4, 'LessThanOrEqual': 5, 'Contains': 6,
            'StartsWith': 7, 'EndsWith': 8, 'In': 9, 'NotIn': 10,
            'Is': 11, 'IsNot': 12, 'MoreThan': 13
        };

        const numericOperators = stringOperators.map(op => operatorMap[op]).filter(op => op !== undefined);

        console.log('Available operators for', condition.filterType, '- strings:', stringOperators, 'numeric:', numericOperators);
        console.log('Current condition operator:', condition.operator, 'type:', typeof condition.operator);

        return numericOperators;
    }
    
    getSelectedFilterMetadata(condition: FilterConditionDto): FilterTypeMetadataDto {
        if (!this.availableFilterTypes || !condition) {
            return null;
        }
        return this.availableFilterTypes.find(ft => ft.type === condition.filterType);
    }
    
    getOperatorDisplayText(operator: number): string {
        const operatorMap: { [key: number]: string } = {
            0: this.l('Equals'),
            1: this.l('NotEquals'),
            2: this.l('GreaterThan'),
            3: this.l('LessThan'),
            4: this.l('GreaterThanOrEqual'),
            5: this.l('LessThanOrEqual'),
            6: this.l('Contains'),
            7: this.l('StartsWith'),
            8: this.l('EndsWith'),
            9: this.l('In'),
            10: this.l('NotIn'),
            11: this.l('Is'),
            12: this.l('IsNot'),
            13: this.l('MoreThan')
        };
        return operatorMap[operator] || operator.toString();
    }
    
    needsValueInput(condition: FilterConditionDto): boolean {
        // All standard operators need value input
        // Boolean types will show radio buttons instead of text input
        return true;
    }
    
    isBooleanType(filterType: string): boolean {
        return filterType === 'BalanceDue' || filterType === 'BoothStaff';
    }
    
    getFilterOptions(filterType: string): FilterOptionDto[] {
        return this.availableOptions[filterType] || [];
    }
    
    getDemographicOptions(): any[] {
        return this.demographicOptions || [];
    }
    
    getDemographicQuestionOptions(questionId: string): FilterOptionDto[] {
        if (!questionId) {
            return [];
        }
        const demo = this.demographicOptions.find(d => d.questionId === questionId);
        return demo ? demo.options : [];
    }
    
    getQuestionId(condition: FilterConditionDto): string {
        return condition.parameters && condition.parameters.QuestionId ? condition.parameters.QuestionId : '';
    }
    
    isValidCondition(condition: FilterConditionDto): boolean {
        // Must have filter type
        if (!condition.filterType) {
            return false;
        }

        // Must have operator
        if (!condition.operator) {
            return false;
        }

        // Demographics special validation
        if (condition.filterType === 'Demographics') {
            // Must have question selected
            if (!condition.parameters || !condition.parameters.QuestionId) {
                return false;
            }
            // Must have answer value
            if (!condition.value) {
                return false;
            }
        }
        // Package filters with Contains operator need text input
        else if (condition.filterType === 'Package' && condition.operator && condition.operator.toString() === 'Contains') {
            if (!condition.value || condition.value.toString().trim() === '') {
                return false;
            }
        }
        // All other filters need a value
        else {
            if (!condition.value && condition.value !== 0) { // Allow 0 as valid value
                return false;
            }
        }

        return true;
    }
    
    isFilterValid(): boolean {
        if (!this.filterConfiguration.conditions || this.filterConfiguration.conditions.length === 0) {
            return false;
        }
        
        return this.filterConfiguration.conditions.every(condition => this.isValidCondition(condition));
    }
    
    testFilter(): void {
        if (!this.isFilterValid() || this.testing) {
            return;
        }
        
        this.testing = true;
        this.testResults = null;
        
        // Use the email campaign service to test the filter (works for both email and SMS)
        // Convert SmsCampaignFilterDto to EmailCampaignFilterDto
        const filterDto = new EmailCampaignFilterDto();
        filterDto.conditions = this.filterConfiguration.conditions;
        filterDto.logic = this.filterConfiguration.logicType === FilterLogicType.And ? FilterLogic.And : FilterLogic.Or;
        
        (this._emailCampaignService as any).testFilter(this.eventId, filterDto)
            .subscribe(
                (result) => {
                    this.testing = false;
                    this.testResults = {
                        totalCount: result.totalCount,
                        recipients: result.items
                    };
                },
                (error) => {
                    this.testing = false;
                    this.message.error(this.l('ErrorTestingFilter'));
                }
            );
    }
    
    closeTestResults(): void {
        this.testResults = null;
    }
}