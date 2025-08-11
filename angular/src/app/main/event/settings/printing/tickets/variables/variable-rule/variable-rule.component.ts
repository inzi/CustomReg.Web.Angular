import { Component, OnInit, Input, Injector } from '@angular/core';
import { PrintingVariableCondition, PrintingVariablePackageCondition, PrintingVariableSelectionCondition, PrintingVariableDemographicCondition } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import * as _ from 'lodash';

@Component({
  selector: 'printing-variable-rule',
  templateUrl: './variable-rule.component.html',
  styleUrls: ['./variable-rule.component.css']
})
export class VariableRuleComponent extends AppComponentBase implements OnInit {

  @Input() name = '';
  @Input() condition: PrintingVariableCondition;

  tabActive = 0;

  packages = this.event.packages;
  selections = this.event.selections;
  demographics = this.event.demographicItems;

  constructor(
    injector: Injector
  ) {
    super(injector);
  }

  ngOnInit() {
    if (this.condition.packages.length) {
      this.tabActive = 1;
    } else if (this.condition.selections.length) {
      this.tabActive = 2;
    } else if (this.condition.demographics.length) {
      this.tabActive = 3;
    }
  }

  tab(index: number) {
    this.tabActive = index;
    this.condition.packages = [];
    this.condition.selections = [];
    this.condition.demographics = [];
  }

  addPackage() {
    this.condition.packages.push(new PrintingVariablePackageCondition({
      text: 'Text To Display',
      packageId: undefined
    }));
  }
  deletePackage(rule: PrintingVariablePackageCondition) {
    _.remove(this.condition.packages, rule);
    this.notify.success(this.l('Deleted Successfully'));
  }

  addSelection() {
    this.condition.selections.push(new PrintingVariableSelectionCondition({
      text: 'Text To Display',
      selectionId: undefined
    }));
  }
  deleteSelection(rule: PrintingVariableSelectionCondition) {
    _.remove(this.condition.selections, rule);
    this.notify.success(this.l('Deleted Successfully'));
  }

  addDemographic() {
    this.condition.demographics.push(new PrintingVariableDemographicCondition({
      text: 'Text To Display',
      demographicItemId: undefined,
      value: 'Answer Value'
    }));
  }
  deleteDemographic(rule: PrintingVariableDemographicCondition) {
    _.remove(this.condition.demographics, rule);
    this.notify.success(this.l('Deleted Successfully'));
  }

}
