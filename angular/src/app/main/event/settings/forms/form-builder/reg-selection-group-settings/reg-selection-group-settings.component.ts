import { Component, Injector, Input, Output, EventEmitter } from '@angular/core';

import { AppComponentBase } from '@shared/common/app-component-base';

import { EventServiceProxy, ProductListDto } from '@shared/service-proxies/service-proxies';
import { FieldDto } from '@shared/service-proxies/service-proxies';

import * as _ from 'lodash';

@Component({
    selector: 'reg-selection-group-settings',
    templateUrl: './reg-selection-group-settings.component.html',
    styleUrls: ['./reg-selection-group-settings.component.less']
})
export class RegSelectionGroupSettingsComponent extends AppComponentBase {

    @Input() field: FieldDto = undefined;
    @Output() saveChanges: EventEmitter<any> = new EventEmitter<any>();

    selections = this.event.selections;
    loadingSelections = false;

    constructor(
        injector: Injector,
    ) {
        super(injector);
    }

    get selectedSelections(): ProductListDto[] {
        if (this.field.children && this.selections) {
            return this.field.children.map(o => this.selections.find(p => p.id === o.selectionId));
        } else { return []; }
    }

    get unSelectedSelections(): ProductListDto[] {
        if (this.selections) {
            return _.difference(this.selections, this.selectedSelections);
        } else { return []; }
    }

    selectSelection(mySelection: ProductListDto): void {
        this.field.children.push(FieldDto.fromJS({
            selectionId: mySelection.id,
            label: mySelection.name,
            tooltip: '',
            html: '',
            stateRules: []
        }));
    }

    unSelectSelection(mySelection: ProductListDto): void {
        _.remove(this.field.children, o => o.selectionId === mySelection.id);
    }

    moveUp(mySelection: ProductListDto): void {
        let currentIndex = this.field.children.findIndex(o => o.selectionId === mySelection.id);
        let item = this.field.children[currentIndex];
        this.field.children.splice(currentIndex, 1);
        this.field.children.splice(currentIndex - 1, 0, item);
    }
    moveDown(mySelection: ProductListDto): void {
        let currentIndex = this.field.children.findIndex(o => o.selectionId === mySelection.id);
        let item = this.field.children[currentIndex];
        this.field.children.splice(currentIndex, 1);
        this.field.children.splice(currentIndex + 1, 0, item);
    }

    save() {
        this.saveChanges.emit();
    }
}
