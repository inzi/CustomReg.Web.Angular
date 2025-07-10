import { Component, ViewChild, OnInit, Injector, Output, EventEmitter, ElementRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { EventServiceProxy, RegistrantServiceProxy, ProductDisplayDto, ProductSaleListDto, ProductSaleEditDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import * as _ from 'lodash';
import { Observable, forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'registrant-edit-product-modal',
    templateUrl: './edit-product-modal.component.html',
    styleUrls: ['./edit-product-modal.component.css']
})
export class EditProductModalComponent extends AppComponentBase {

    @ViewChild('editModal') modal: ModalDirective;
    @ViewChild('productForm') productForm: FormGroup;

    @Output() modalSave: EventEmitter<ProductSaleListDto> = new EventEmitter<ProductSaleListDto>();

    active = false;
    loading = false;
    saving = false;
    manualPricingEnabled = false;

    constructor(
        injector: Injector,
        private _eventService: EventServiceProxy,
        private _registrantService: RegistrantServiceProxy
    ) {
        super(injector);
    }

    registrantId: string;

    productSale: ProductSaleEditDto;
    productName: string;

    package: ProductDisplayDto;
    selection: ProductDisplayDto;
    private fetchData(): Observable<any[]> {
        const packagesObservable = this._eventService.getPackagesForDisplay(this.event.id);
        const selectionsObeservable = this._eventService.getSelectionsForDisplay(this.event.id);

        return forkJoin([packagesObservable, selectionsObeservable]);
    };
    show(registrantId: string, productSale: ProductSaleListDto): void {
        this.loading = true;
            this.fetchData()
            .pipe(finalize(() => this.loading = false))
            .subscribe(([p, s]) => {

                this.registrantId = registrantId;

                this.productSale = ProductSaleEditDto.fromJS(productSale.toJSON()); //copy
                if (productSale.package) {
                    this.productSale.productId = productSale.package.id;
                    this.productName = productSale.package.name;
                    this.package = p.find(x => x.id === productSale.package.id);
                } else if (productSale.selection) {
                    this.productSale.productId = productSale.selection.id;
                    this.productName = productSale.selection.name;
                    this.selection = s.find(x => x.id === productSale.selection.id);
                }

                this.active = true;
                this.modal.show();
            });
    }

    get totalPrice() {
        return Math.max(0, (this.productSale.salesPrice - this.productSale.discountAmount) * this.productSale.quantity);
    }


    get hasQuantityDropdown(): boolean {
        return this.selection && this.selection.quantityPerPersonAllowed > 1;
    }
    get canEditAnyFields(): boolean {
        return this.isGranted('Pages.Tenant.Event.Attendees.Products.ManualPricing') || this.hasQuantityDropdown;
    }

    save(): void {
        if (!this.productForm.pristine) {
            this.saving = true;
            this._registrantService.updateProductSale(
                this.registrantId,
                this.productSale
            )
                .pipe(finalize(() => this.saving = false))
                .subscribe(modifiedSale => {
                    this.notify.info(this.l('SavedSuccessfully'));
                    this.modalSave.emit(modifiedSale);
                    this.active = false;
                    this.modal.hide();
                });
        } else {
            this.notify.info('No changes made.  Nothing to save.');
            this.active = false;
            this.modal.hide();
        }
    }

    close(): void {
        if (!this.productForm.pristine) {
            this.message.confirm(
                'You will lose data on this form',
                'Really Close?',
                isConfirmed => {
                    if (isConfirmed) {
                        this.active = false;
                        this.modal.hide();
                    }
                }
            );
        } else {
            this.active = false;
            this.modal.hide();
        }
    }

}
