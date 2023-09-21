import { Component, OnChanges, Injector, ViewChild, Input, Output, EventEmitter, ElementRef } from '@angular/core';
import { NgForm } from '@angular/forms';

import { AppComponentBase } from '@shared/common/app-component-base';

import { EventServiceProxy, ProductListDto } from '@shared/service-proxies/service-proxies';
import { FieldDto } from '@shared/service-proxies/service-proxies';

import * as _ from 'lodash';

@Component({
    selector: 'reg-package-group-settings',
    templateUrl: './reg-package-group-settings.component.html',
    styleUrls: ['./reg-package-group-settings.component.less']
})
export class RegPackageGroupSettingsComponent extends AppComponentBase {

    @Input() field: FieldDto = undefined;
    @Output() saveChanges: EventEmitter<any> = new EventEmitter<any>();

    packages = this.event.packages;
    loadingPackages = false;

    constructor(
        private _eventService: EventServiceProxy,
        injector: Injector,
    ) {
        super(injector);
    }

    get selectedPackages(): ProductListDto[] {
        if (this.field.children && this.packages) {
            return this.field.children.map(o => this.packages.find(p => p.id === o.packageId));
        } else { return []; }
    }

    get unSelectedPackages(): ProductListDto[] {
        if (this.packages) {
            return _.difference(this.packages, this.selectedPackages);
        } else { return []; }
    }

    selectPackage(myPackage: ProductListDto): void {
        this.field.children.push(FieldDto.fromJS({
            packageId: myPackage.id,
            label: myPackage.name,
            tooltip: '',
            html: '',
            stateRules: []
        }));
    }

    unSelectPackage(myPackage: ProductListDto): void {
        _.remove(this.field.children, o => o.packageId === myPackage.id);
    }

    moveUp(myPackage: ProductListDto): void {
        let currentIndex = this.field.children.findIndex(o => o.packageId === myPackage.id);
        let item = this.field.children[currentIndex];
        this.field.children.splice(currentIndex, 1);
        this.field.children.splice(currentIndex - 1, 0, item);
    }
    moveDown(myPackage: ProductListDto): void {
        let currentIndex = this.field.children.findIndex(o => o.packageId === myPackage.id);
        let item = this.field.children[currentIndex];
        this.field.children.splice(currentIndex, 1);
        this.field.children.splice(currentIndex + 1, 0, item);
    }

    save() {
        this.saveChanges.emit();
    }
}
