import { Component, Injector, ViewChild, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { fadeInOutAnimation } from '@shared/animations/componentTransition';
import { AppComponentBase } from '@shared/common/app-component-base';

import { EventServiceProxy, PackageEditDto, SelectionEditDto, PricingPeriodsListDto } from '@shared/service-proxies/service-proxies';

import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
const uuidv4 = require('uuid/v4');


@Component({
    selector: 'settings-product-summary',
    templateUrl: './product-summary.component.html',
    styleUrls: ['./product-summary.component.css'],
    animations: [appModuleAnimation(), fadeInOutAnimation()]
})
export class ProductSummaryComponent extends AppComponentBase implements OnInit {

    packages: PackageEditDto[];
    loadingPackages = true;
    @ViewChild('packagesForm', { static: false }) packagesForm: NgForm;

    selections: SelectionEditDto[];
    loadingSelections = true;
    @ViewChild('selectionsForm', { static: false }) selectionsForm: NgForm;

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

    //BEGIN Selections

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
}
