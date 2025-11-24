import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef } from '@angular/core';
import { FormGroup } from '@angular/forms';

import { ModalDirective } from 'ngx-bootstrap/modal';
import { EventServiceProxy, RegistrantServiceProxy, RegistrantDto, ProductDisplayDto, ProductSaleListDto, ProductSaleEditDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { PricingService } from '@shared/common/pricing/pricing.service';

import * as _ from 'lodash';
import { Observable, forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'registrant-add-products',
    templateUrl: './add-products-modal.component.html',
    styleUrls: ['./add-products-modal.component.less']
})
export class AddProductsModalComponent extends AppComponentBase {

    @ViewChild('editModal') modal: ModalDirective;
    @ViewChild('productForm') productForm: FormGroup;

    @Output() modalSave: EventEmitter<ProductSaleListDto[]> = new EventEmitter<ProductSaleListDto[]>();

    active = false;
    loading = false;
    saving = false;

    packageSale: ProductSaleEditDto;
    selectionSales = new Array<ProductSaleEditDto>();

    constructor(
        injector: Injector,
        private _eventService: EventServiceProxy,
        private _registrantService: RegistrantServiceProxy,
        private _pricingService: PricingService
    ) {
        super(injector);
    }

    registrant: RegistrantDto;
    packages: ProductDisplayDto[];
    selections: ProductDisplayDto[];


    packageSelected() {
        let packageMatched = this.packages.find(x => x.id === this.packageSale.productId);
        this.packageSale = new ProductSaleEditDto({
            id: '',
            productId: this.packageSale.productId,
            saleName: undefined,
            quantity: 1,
            salesPrice: packageMatched.currentPrice,
            discountAmount: 0,
            productType: 2, // EnumProductType.Package
            productTags: undefined,
            productSaleId: undefined,
            serviceFeePercentage: 0,
            serviceFee: 0,
            taxationFeePercentage: 0,
            hasReceipt: false
        });
    }

    selectionSale(productId: string): ProductSaleEditDto | undefined {
        return this.selectionSales.find(x => x.productId === productId);
    }
    isSelected(productId: string): boolean {
        return !!this.selectionSale(productId);
    }
    toggleSelected(id: string): void {
        if (this.isSelected(id)) {
            _.remove(this.selectionSales, sale => sale.productId === id);
        } else {
            let selectionMatched = this.selections.find(x => x.id === id);
            this.selectionSales.push(new ProductSaleEditDto({
                id: '',
                productId: id,
                saleName: undefined,
                quantity: 1,
                salesPrice: selectionMatched.currentPrice,
                discountAmount: 0,
                productType: 1, // EnumProductType.Selection
                productTags: undefined,
                productSaleId: undefined,
                serviceFeePercentage: 0,
                serviceFee: 0,
                taxationFeePercentage: 0,
                hasReceipt: false
            }));
        }
    }

    GetData() {
        var _observablePackages = this._eventService.getPackagesForDisplay(this.event.id);
        var _observableSelections = this._eventService.getSelectionsForDisplay(this.event.id);

        return forkJoin([_observablePackages, _observableSelections]); 
    }

    show(registrant: RegistrantDto): void {
        this.loading = true;
        this.active = true;
        this.modal.show();

        this.GetData()
            .pipe(finalize(() => this.loading = false))
            .subscribe(([p, s]) => {
                this.packages = p.sort((a, b) =>
                    a.displayOrder ?
                        a.displayOrder - b.displayOrder :
                        a.name.localeCompare(b.name)
                );
                this.selections = s.sort((a, b) =>
                    a.displayOrder ?
                        a.displayOrder - b.displayOrder :
                        a.name.localeCompare(b.name)
                );

                this.registrant = registrant;
                this.packageSale = null;
                this.selectionSales = new Array<ProductSaleEditDto>();

                if (this.registrant.salesLedger) {
                    let packageSale = this.registrant.salesLedger.productSales.filter(s => !s.isDeleted).find(sale => !!sale.package);
                    if (packageSale) {
                        this.packageSale = ProductSaleEditDto.fromJS(packageSale.toJSON()); //copy
                        this.packageSale.productId = packageSale.package.id;
                    } else {
                        this.packageSale = new ProductSaleEditDto();
                        this.packageSale.productId = '';
                    }

                    let selectionSales = this.registrant.salesLedger.productSales.filter(s => !s.isDeleted).filter(sale => !!sale.selection);
                    selectionSales.forEach(sale => {
                        let editDto = ProductSaleEditDto.fromJS(sale.toJSON()); //copy
                        editDto.productId = sale.selection.id;
                        this.selectionSales.push(editDto);
                    });
                }
            });
    }

    get productSales(): ProductSaleEditDto[] {
        let dto = [];
        if (this.packageSale && this.packageSale.productId) {
            dto.push(this.packageSale);
        }
        dto = _.concat(dto, this.selectionSales);
        return dto;
    }
    get totalPrice(): number {
        return _.sumBy(this.productSales, sale => Math.max(0, (sale.salesPrice - sale.discountAmount) * sale.quantity));
    }

    save(): void {
        this.saving = true;

        // Sanitize product sales to ensure empty id fields are set to null instead of empty string
        let sanitizedProductSales = this._pricingService.sanitizeProductSaleEditDtoForPost(this.productSales);

        this._registrantService.putProductSales(
            this.registrant.id,
            sanitizedProductSales
        )
            .pipe(finalize(() => this.saving = false))
            .subscribe(newSales => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(newSales);
                this.active = false;
                this.modal.hide();
            });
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
