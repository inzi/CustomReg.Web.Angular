import { Component, OnChanges, Injector, Input, Output, EventEmitter, ElementRef } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

import { ItemVisibilityRule, FieldDto, DemographicItemListDto } from '@shared/service-proxies/service-proxies';
import { FormBuilderService } from '@app/main/event/settings/forms/form-builder/formbuilder.service';
import { countries, Country } from 'typed-countries';

@Component({
    selector: 'field-state-rule',
    templateUrl: './field-state-rule.component.html',
    styleUrls: ['./field-state-rule.component.less']
})
export class FieldStateRuleComponent extends AppComponentBase implements OnChanges {

    @Input() field: FieldDto;
    @Input() rule: ItemVisibilityRule;

    @Output() saveChanges: EventEmitter<any> = new EventEmitter<any>();

    ruleType: string;

    constructor(
        injector: Injector,
        componentElement: ElementRef,
        private _formBuilderService: FormBuilderService
    ) {
        super(injector);

    }

    private demographics = this.event.demographicItems;
    private packages = this.event.packages;
    private selections = this.event.selections;

    countries: Country[] = countries;

    ngOnChanges() {
        if (this.field) {
            if (this.rule.packageId) {
                this.ruleType = 'package';
            } else if (this.rule.selectionId) {
                this.ruleType = 'selection';
            } else if (this.rule.demographicItemId) {
                this.ruleType = 'demographic';
            } else if (this.rule.country) {
                this.ruleType = 'country';
            } else if (this.rule.membershipType) {
                this.ruleType = 'membershipType';
            } else if (this.rule.promoCode) {
                this.ruleType = 'promoCode';
            }
        }
    }

    selectedDemographic(demographicItemId): DemographicItemListDto {
        return this.demographics.find(d => d.id === demographicItemId);
    }
}
