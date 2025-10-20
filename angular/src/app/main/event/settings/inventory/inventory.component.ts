import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { fadeInOutAnimation } from '@shared/animations/componentTransition';
import { AppComponentBase } from '@shared/common/app-component-base';

import {
    EventServiceProxy,
    ProductsInventoryListDto, ProductsInventoryEditDto, EventInputListDtoOfProductsInventoryEditDto
} from '@shared/service-proxies/service-proxies';

import * as _ from 'lodash';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'app-inventory',
    templateUrl: './inventory.component.html',
    styleUrls: ['./inventory.component.css'],
    animations: [appModuleAnimation(), fadeInOutAnimation()]
})
export class InventoryComponent extends AppComponentBase implements OnInit {

    packages: ProductsInventoryListDto[] = [];
    packagesSharedMaxEdited = false;
    loadingPackages = true;
    editPackagesEnabled = false;
    savingPackages = false;
    @ViewChild('packagesForm') packagesForm: NgForm;

    selections: ProductsInventoryListDto[] = [];
    selectionsSharedMaxEdited = false;
    loadingSelections = true;
    editSelectionsEnabled = false;
    savingSelections = false;
    @ViewChild('selectionsForm') selectionsForm: NgForm;

    constructor(
        private _eventService: EventServiceProxy,
        injector: Injector
    ) {
        super(injector);
    }

    ngOnInit() {
        this.getPackages();
        this.getSelections();
    }

    editingSharedMax(items: any[]): boolean {
        return items.some(p => p.editingSharedMax);
    }

    packagesShareMax(items: any[], item: any): void {
        let editingSharedMaxOfThisItem = items.find(p => p.editingSharedMax);
        editingSharedMaxOfThisItem.products = editingSharedMaxOfThisItem.products.concat(item.products);
        _.pull(this.packages, item);
        this.packagesSharedMaxEdited = true;
        this.packagesForm.form.markAsTouched();
    }

    packagesUnshareMax(packageInventory: ProductsInventoryListDto, item: any): void {
        _.pull(packageInventory.products, item);
        this.packages.push(new ProductsInventoryListDto({
            id: null,
            products: [item],
            maximumCapacity: null,
            actionOnMaximumCapacityReached: null,
            waitlistMaximumCapacity: null,
            actionOnWaitlistMaximumCapacityReached: null,
            productsCount: null
        }));
        // Maintain the original sort order after unlinking
        this.packages = this.packages.sort((a, b) => a.products.length - b.products.length);
        this.packagesSharedMaxEdited = true;
        this.packagesForm.form.markAsTouched();
    }
    getPackages() {
        this.loadingPackages = true;
        this._eventService.getPackagesInventory(this.event.id).subscribe((result) => {
            this.packages = result.items
                .sort((a, b) => a.products.length - b.products.length);
            this.loadingPackages = false;
            this.packagesSharedMaxEdited = false;
            this.packagesForm.form.markAsUntouched();
        });
    }

    savePackages(): void {
        this.savingPackages = true;
        this._eventService.putPackagesInventory(new EventInputListDtoOfProductsInventoryEditDto({
            eventId: this.event.id,
            items: this.packages
        }))
            .pipe(finalize(() => this.savingPackages = false))
            .subscribe((result) => {
                this.notify.success(this.l('SuccessfullySaved'));
                this.editPackagesEnabled = false;
                this.getPackages();
            });
    }


    selectionsShareMax(items: any[], item: any): void {
        let editingSharedMaxOfThisItem = items.find(p => p.editingSharedMax);
        editingSharedMaxOfThisItem.products = editingSharedMaxOfThisItem.products.concat(item.products);
        _.pull(this.selections, item);
        this.selectionsSharedMaxEdited = true;
        this.selectionsForm.form.markAsTouched();
    }

    selectionsUnshareMax(selectionInventory: ProductsInventoryListDto, item: any): void {
        _.pull(selectionInventory.products, item);
        this.selections.push(new ProductsInventoryListDto({
            id: null,
            products: [item],
            maximumCapacity: null,
            actionOnMaximumCapacityReached: null,
            waitlistMaximumCapacity: null,
            actionOnWaitlistMaximumCapacityReached: null,
            productsCount: null
        }));
        // Maintain the original sort order after unlinking
        this.selections = this.selections.sort((a, b) => a.products.length - b.products.length);
        this.selectionsSharedMaxEdited = true;
        this.selectionsForm.form.markAsTouched();
    }

    getSelections() {
        this.loadingSelections = true;
        this._eventService.getSelectionsInventory(this.event.id).subscribe((result) => {
            this.selections = result.items
                .sort((a, b) => a.products.length - b.products.length);
            this.loadingSelections = false;
            this.selectionsSharedMaxEdited = false;
            this.selectionsForm.form.markAsUntouched();
        });
    }

    saveSelections(): void {
        this.savingSelections = true;
        this._eventService.putSelectionsInventory(new EventInputListDtoOfProductsInventoryEditDto({
            eventId: this.event.id,
            items: this.selections
        }))
            .pipe(finalize(() => this.savingSelections = false))
            .subscribe((result) => {
                this.notify.success(this.l('SuccessfullySaved'));
                this.editSelectionsEnabled = false;
                this.getSelections();
            });
    }

}
