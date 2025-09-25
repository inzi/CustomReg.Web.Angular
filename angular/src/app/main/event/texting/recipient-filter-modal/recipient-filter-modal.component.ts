import { Component, OnInit, Injector, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { AppComponentBase } from '@shared/common/app-component-base';
import { EmailCampaignFilterDto, FilterConditionDto } from '@shared/service-proxies/service-proxies';

@Component({
    selector: 'app-recipient-filter-modal',
    templateUrl: './recipient-filter-modal.component.html',
    styleUrls: ['./recipient-filter-modal.component.css']
})
export class RecipientFilterModalComponent extends AppComponentBase implements OnInit {
    @ViewChild('filterModal', { static: false }) modal: ModalDirective;
    
    @Input() eventId: number;
    @Output() filterSaved = new EventEmitter<any>();
    
    active = false;
    saving = false;
    
    filterConfiguration: EmailCampaignFilterDto;
    originalFilterConfiguration: any;
    
    constructor(
        injector: Injector
    ) {
        super(injector);
    }
    
    ngOnInit(): void {
    }
    
    show(filterConfig?: any): void {
        if (filterConfig) {
            this.originalFilterConfiguration = JSON.parse(JSON.stringify(filterConfig));
            // Use EmailCampaignFilterDto format
            const emailCampaignFilter = new EmailCampaignFilterDto();

            // Properly convert conditions with all properties preserved
            emailCampaignFilter.conditions = [];
            if (filterConfig.conditions && filterConfig.conditions.length > 0) {
                emailCampaignFilter.conditions = filterConfig.conditions.map(condition => {
                    const newCondition = new FilterConditionDto();
                    newCondition.filterType = condition.filterType;
                    newCondition.property = condition.property;

                    // Ensure operator is properly converted - may be stored as string but needs to be enum number
                    if (condition.operator !== undefined && condition.operator !== null) {
                        // Convert string operators to numbers if needed
                        if (typeof condition.operator === 'string') {
                            const operatorMap = {
                                'Equals': 0, 'NotEquals': 1, 'GreaterThan': 2, 'LessThan': 3,
                                'GreaterThanOrEqual': 4, 'LessThanOrEqual': 5, 'Contains': 6,
                                'StartsWith': 7, 'EndsWith': 8, 'In': 9, 'NotIn': 10,
                                'Is': 11, 'IsNot': 12, 'MoreThan': 13
                            };
                            newCondition.operator = operatorMap[condition.operator] !== undefined ? operatorMap[condition.operator] : condition.operator;
                        } else {
                            newCondition.operator = condition.operator;
                        }
                    }

                    newCondition.value = condition.value;
                    newCondition.values = condition.values;
                    newCondition.parameters = condition.parameters || {};

                    console.log('Converting condition - original operator:', condition.operator, 'type:', typeof condition.operator);
                    console.log('Converting condition - new operator:', newCondition.operator, 'type:', typeof newCondition.operator);
                    console.log('Full original condition:', condition);
                    console.log('Full converted condition:', newCondition);
                    return newCondition;
                });
            }

            // Properly handle logic conversion - EmailCampaignFilterDto uses 'logic'
            emailCampaignFilter.logic = filterConfig.logic !== undefined ? filterConfig.logic : (filterConfig.logicType || 0);
            this.filterConfiguration = emailCampaignFilter;
        } else {
            this.originalFilterConfiguration = {};
            const emailCampaignFilter = new EmailCampaignFilterDto();
            emailCampaignFilter.logic = 0;
            emailCampaignFilter.conditions = [];
            this.filterConfiguration = emailCampaignFilter;
        }

        this.active = true;
        this.modal.show();
    }
    
    onFilterChanged(filter: EmailCampaignFilterDto): void {
        this.filterConfiguration = filter;
    }
    
    save(): void {
        this.saving = true;
        
        // Convert back to the original format if needed
        const filterToSave = {
            conditions: this.filterConfiguration.conditions,
            logic: this.filterConfiguration.logic,
            logicType: this.filterConfiguration.logic
        };
        
        setTimeout(() => {
            this.filterSaved.emit(filterToSave);
            this.close();
            this.saving = false;
        }, 100);
    }
    
    close(): void {
        this.active = false;
        this.modal.hide();
    }
    
    cancel(): void {
        this.filterConfiguration = JSON.parse(JSON.stringify(this.originalFilterConfiguration));
        this.close();
    }
}