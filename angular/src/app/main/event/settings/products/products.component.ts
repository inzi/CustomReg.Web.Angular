import { Component, Injector, ViewChild, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { fadeInOutAnimation } from '@shared/animations/componentTransition';
import { AppComponentBase } from '@shared/common/app-component-base';

import { EventServiceProxy, PackageEditDto, SelectionEditDto, PricingPeriodsListDto, EnumProductType } from '@shared/service-proxies/service-proxies';

import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { v4 as uuidv4 } from 'uuid';


@Component({
    selector: 'app-products',
    templateUrl: './products.component.html',
    styleUrls: ['./products.component.css'],
    animations: [appModuleAnimation(), fadeInOutAnimation()]
})
export class ProductsComponent extends AppComponentBase implements OnInit {

    packages: PackageEditDto[];
    loadingPackages = true;
    @ViewChild('packagesForm') packagesForm: NgForm;

    selections: SelectionEditDto[];
    loadingSelections = true;
    @ViewChild('selectionsForm') selectionsForm: NgForm;

    showAdvancedSettings = false;

    pricingPeriods: PricingPeriodsListDto[] = this.event.pricingPeriods;

    readonly = !this.isGranted('Pages.Tenant.Event.Settings.Products.Edit');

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

    pricingPeriodsChanged(pricingPeriods: PricingPeriodsListDto[]) {
        this.pricingPeriods = pricingPeriods;
        this.getPackages();
        this.getSelections();
    }

    //BEGIN Packages

    otherRegistrantTypeNames(thisOne: string) {
        return _.uniq(
            this.packages
                .map(p => p.registrantType)
                .concat(...this.event.registrantTypes)
                .filter(p => p !== thisOne)
        );
    }

    addPackage(): void {
        let newItemTemplate = new PackageEditDto();
        newItemTemplate.id = uuidv4();
        newItemTemplate.name = '';
        newItemTemplate.registrantType = 'Attendee';
        newItemTemplate.pricingPeriodPrices = Array(this.pricingPeriods.length).fill(undefined);
        this.packages.push(newItemTemplate);
        this.packagesForm.form.markAsTouched();
    }

    deletePackage(item: PackageEditDto): void {
        this.message.confirm(this.l('AreYouSure'), '',result => {
            if (result) {
                _.pull(this.packages, item);
                this.packagesForm.form.markAsTouched();
            }
        });
    }

    movePackageUp(product): void {
        let currentIndex = this.packages.indexOf(product);
        this.packages.splice(currentIndex, 1);
        this.packages.splice(currentIndex - 1, 0, product);
        this.packagesForm.form.markAsTouched();
    }

    movePackageDown(product): void {
        let currentIndex = this.packages.indexOf(product);
        this.packages.splice(currentIndex, 1);
        this.packages.splice(currentIndex + 1, 0, product);
        this.packagesForm.form.markAsTouched();
    }

    getPackages() {
        this.loadingPackages = true;
        this._eventService.getPackages(this.event.id).subscribe((result) => {
            this.packages = result.items;
            this.loadingPackages = false;
            this.packagesForm.form.markAsUntouched();
        });
    }

    savePackages(): void {
        this.loadingPackages = true;
        this._eventService.putPackages(this.event.id, this.packages)
            .pipe(finalize(() => {
                this.loadingPackages = false;
                this.getPackages();
            }))
            .subscribe(() => {
                this.notify.success(this.l('SuccessfullySaved'));
                this.eventDataService.refresh();
            });
    }

    onPackageUsePricingPeriodsChange(packageItem: PackageEditDto): void {
        if (packageItem.usePricingPeriods) {
            // Toggled ON: Copy basePrice to the last pricing period (Regular period)
            if (this.pricingPeriods.length > 0) {
                const regularPeriodIndex = this.pricingPeriods.length - 1;
                if (packageItem.basePrice !== undefined && packageItem.basePrice !== null) {
                    packageItem.pricingPeriodPrices[regularPeriodIndex] = packageItem.basePrice;
                }
            }
        } else {
            // Toggled OFF: Copy the last pricing period (Regular period) back to basePrice
            if (this.pricingPeriods.length > 0) {
                const regularPeriodIndex = this.pricingPeriods.length - 1;
                const regularPrice = packageItem.pricingPeriodPrices[regularPeriodIndex];
                if (regularPrice !== undefined && regularPrice !== null) {
                    packageItem.basePrice = regularPrice;
                }
            }
        }
        this.packagesForm.form.markAsTouched();
    }

    //BEGIN Selections

    addSelection(): void {
        let newItemTemplate = new SelectionEditDto();
        newItemTemplate.id = uuidv4();
        newItemTemplate.name = '';
        newItemTemplate.quantityPerPersonAllowed = 1;
        newItemTemplate.productSubType = 0; // Set to "Undefined" by default
        newItemTemplate.metaData = '{}'; // Initialize with empty JSON object
        newItemTemplate.pricingPeriodPrices = Array(this.pricingPeriods.length).fill(undefined);
        this.selections.push(newItemTemplate);
        this.selectionsForm.form.markAsTouched();
    }

    deleteSelection(item: SelectionEditDto): void {
        this.message.confirm(this.l('AreYouSure'),'', result => {
            if (result) {
                _.pull(this.selections, item);
                this.selectionsForm.form.markAsTouched();
            }
        });
    }

    moveSelectionUp(product): void {
        let currentIndex = this.selections.indexOf(product);
        this.selections.splice(currentIndex, 1);
        this.selections.splice(currentIndex - 1, 0, product);
        this.selectionsForm.form.markAsTouched();
    }

    moveSelectionDown(product): void {
        let currentIndex = this.selections.indexOf(product);
        this.selections.splice(currentIndex, 1);
        this.selections.splice(currentIndex + 1, 0, product);
        this.selectionsForm.form.markAsTouched();
    }

    getSelections() {
        this.loadingSelections = true;
        this._eventService.getSelections(this.event.id).subscribe((result) => {
            this.selections = result.items;
            this.loadingSelections = false;
            this.selectionsForm.form.markAsUntouched();
        });
    }

    saveSelections(): void {
        this.loadingSelections = true;
        this._eventService.putSelections(this.event.id, this.selections)
            .pipe(finalize(() => {
                this.loadingSelections = false;
                this.getSelections();
            }))
            .subscribe(() => {
                this.notify.success(this.l('SuccessfullySaved'));
                this.getSelections();
                this.eventDataService.refresh();
            });
    }

    onSelectionUsePricingPeriodsChange(selection: SelectionEditDto): void {
        if (selection.usePricingPeriods) {
            // Toggled ON: Copy basePrice to the last pricing period (Regular period)
            if (this.pricingPeriods.length > 0) {
                const regularPeriodIndex = this.pricingPeriods.length - 1;
                if (selection.basePrice !== undefined && selection.basePrice !== null) {
                    selection.pricingPeriodPrices[regularPeriodIndex] = selection.basePrice;
                }
            }
        } else {
            // Toggled OFF: Copy the last pricing period (Regular period) back to basePrice
            if (this.pricingPeriods.length > 0) {
                const regularPeriodIndex = this.pricingPeriods.length - 1;
                const regularPrice = selection.pricingPeriodPrices[regularPeriodIndex];
                if (regularPrice !== undefined && regularPrice !== null) {
                    selection.basePrice = regularPrice;
                }
            }
        }
        this.selectionsForm.form.markAsTouched();
    }

    nameToSafeClassName(name: string): string { 
        return name.replace(/[^a-zA-Z0-9]/g, '-'); 
    }

    onProductSubTypeChange(selection: SelectionEditDto): void {
        // Auto-populate metadata for Device Rental and Lead Retrieval License Key
        // Convert to number since HTML select returns string values
        const subTypeNumber = Number(selection.productSubType);
        
        if (subTypeNumber === EnumProductType.DeviceRental || subTypeNumber === EnumProductType.LeadRetrievalLicenseKey) {
            selection.metaData = '{"quantity": 1}';
        } else {
            // Clear metadata for all other sub types
            selection.metaData = '{}';
        }
        
        // Mark the form as touched to ensure Angular detects the change
        this.selectionsForm.form.markAsTouched();
    }
}
