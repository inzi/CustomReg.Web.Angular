import { Component, Injector, Input, Output, EventEmitter, ElementRef } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { FieldDto, ItemVisibilityRule, VisibilityActionType } from '@shared/service-proxies/service-proxies';

import * as _ from 'lodash';

@Component({
    selector: 'reg-visibility',
    templateUrl: './reg-visibility.component.html',
    styleUrls: ['./reg-visibility.component.less']
})
export class RegVisibilityComponent extends AppComponentBase {

    @Input() field: FieldDto = undefined;

    @Output() saveChanges: EventEmitter<FieldDto> = new EventEmitter<FieldDto>();

    sourceElement: any;

    constructor(
        injector: Injector,
        componentElement: ElementRef,
    ) {
        super(injector);
        this.sourceElement = componentElement.nativeElement;

    }

    save(): void {
        this.field.visibilityRules = _.concat(this.visibilityRules, this.disabledRules);
        this.saveChanges.emit(this.field);
    }

    get visibilityRules(): ItemVisibilityRule[] {
        return this.field.visibilityRules ?
            this.field.visibilityRules.filter(this.isVisibilityRule) :
            [];
    }
    isVisibilityRule = (rule: ItemVisibilityRule) => [VisibilityActionType.Show, VisibilityActionType.Hide].indexOf(rule.action) >= 0;
    addVisibilityRule(): void {
        let action = this.field.hidden ? VisibilityActionType.Show : VisibilityActionType.Hide;
        if (!this.field.visibilityRules) {
            this.field.visibilityRules = [];
        }
        this.field.visibilityRules.push(ItemVisibilityRule.fromJS({ action: action }));
    }
    deleteVisibilityRule(rule: ItemVisibilityRule): void {
        _.pull(this.field.visibilityRules, rule);
        this.save();
    }
    markAsVisible(): void {
        if (this.field.visibilityRules && this.field.visibilityRules.some(this.isVisibilityRule)) {
            this.message.confirm(
                this.l('ChangingThisSettingWillRemoveLogicRules'),
                this.l('AreYouSure'),
                isConfirmed => {
                    if (isConfirmed) {
                        this.field.hidden = false;
                        _.remove(this.field.visibilityRules, this.isVisibilityRule);
                        this.save();
                    }
                }
            );
        } else {
            this.field.hidden = false;
            this.save();
        }
    }
    markAsHidden(): void {
        if (this.field.visibilityRules && this.field.visibilityRules.some(this.isVisibilityRule)) {
            this.message.confirm(
                this.l('ChangingThisSettingWillRemoveLogicRules'),
                this.l('AreYouSure'),
                isConfirmed => {
                    if (isConfirmed) {
                        this.field.hidden = true;
                        _.remove(this.field.visibilityRules, this.isVisibilityRule);
                        this.save();
                    }
                }
            );
        } else {
            this.field.hidden = true;
            this.save();
        }
    }

    get disabledRules(): ItemVisibilityRule[] {
        return this.field.visibilityRules ?
            this.field.visibilityRules.filter(this.isDisabilityRule) :
            [];
    }
    isDisabilityRule = (rule: ItemVisibilityRule) => [VisibilityActionType.Enable, VisibilityActionType.Disable].indexOf(rule.action) >= 0;
    addDisabledRule(): void {
        let action = this.field.disabled ? VisibilityActionType.Enable : VisibilityActionType.Disable;
        if (!this.field.visibilityRules) {
            this.field.visibilityRules = [];
        }
        this.field.visibilityRules.push(ItemVisibilityRule.fromJS({ action: action }));
    }
    deleteDisabledRule(rule: ItemVisibilityRule): void {
        _.pull(this.field.visibilityRules, rule);
        this.save();
    }
    markAsEnabled(): void {
        if (this.field.visibilityRules.some(this.isDisabilityRule)) {
            this.message.confirm(
                this.l('ChangingThisSettingWillRemoveLogicRules'),
                this.l('AreYouSure'),
                isConfirmed => {
                    if (isConfirmed) {
                        this.field.disabled = false;
                        _.remove(this.field.visibilityRules, this.isDisabilityRule);
                        this.save();
                    }
                }
            );
        } else {
            this.field.disabled = false;
            this.save();
        }
    }
    markAsDisabled(): void {
        if (this.field.visibilityRules.some(this.isDisabilityRule)) {
            this.message.confirm(
                this.l('ChangingThisSettingWillRemoveLogicRules'),
                this.l('AreYouSure'),
                isConfirmed => {
                    if (isConfirmed) {
                        this.field.disabled = true;
                        _.remove(this.field.visibilityRules, this.isDisabilityRule);
                        this.save();
                    }
                }
            );
        } else {
            this.field.disabled = true;
            this.save();
        }
    }
}
