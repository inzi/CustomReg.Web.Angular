import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';

import { ModalDirective } from 'ngx-bootstrap/modal';
import { EventServiceProxy, RegistrantServiceProxy, RegistrantDto, ProductDisplayDto, ProductSaleListDto, ProductSaleEditDto, EnumProductType } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { PricingService } from '@shared/common/pricing/pricing.service';

import * as _ from 'lodash';
import { Observable, Subject, Subscription, forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';
// import { SalesComponent } from '@app/main/event/reports/sales/sales.component';
import { ShoppingCartService } from '@app/shared/formrenderer/shopping-cart.service';
import swal from 'sweetalert2';
const uuidv4 = require('uuid/v4');

@Component({
    selector: 'registrant-add-products',
    templateUrl: './add-products-modal.component.html',
    styleUrls: ['./add-products-modal.component.less'],
})
export class AddProductsModalComponent extends AppComponentBase implements OnInit, OnDestroy {

    @ViewChild('editModal') modal: ModalDirective;
    @ViewChild('productForm') productForm: FormGroup;

    @Output() modalSave: EventEmitter<ProductSaleListDto[]> = new EventEmitter<ProductSaleListDto[]>();

    constructor(
        injector: Injector,
        private _eventService: EventServiceProxy,
        private _registrantService: RegistrantServiceProxy,
        private shoppingCart: ShoppingCartService
    ) {
        super(injector);
    }
    active = false;
    loading = false;
    saving = false;
    registrant: RegistrantDto;
    packages: ProductDisplayDto[];
    selections: ProductDisplayDto[];

    packageSale: ProductSaleEditDto;
    selectionSales = new Array<ProductSaleEditDto>();
    serviceFeeSales = new Array<ProductSaleEditDto>();
    taxationFeeSales = new Array<ProductSaleEditDto>();
    productSales = new Array<ProductSaleEditDto>();

    private productSalesSubject: Subject<ProductSaleEditDto[]> = new Subject<ProductSaleEditDto[]>();
    productSales$: Observable<ProductSaleEditDto[]> = this.productSalesSubject.asObservable();

    productSalesSubscription: Subscription;

    updateProductSales(productSales: ProductSaleEditDto[]) {
        this.productSalesSubject.next(productSales);
    }
    get AllSales(): ProductSaleEditDto[] {
        return [...[this.packageSale], ...this.selectionSales, ...this.serviceFeeSales, ...this.taxationFeeSales];
    }

    ngOnInit(): void {}

    ngOnDestroy() {
        // Unsubscribe from the product sales data stream to prevent memory leaks
        if (!!this.productSalesSubscription) this.productSalesSubscription.unsubscribe();
    }

    _subTotal: number;
    processChanges() {
        console.log('processChanges (add-products-modal.component.ts)');
        // if a package or selection was changed, there may be orphaned service fees
        var _newSales = this.pricingService.SetTaxesAndFees(this.event.settings, this.AllSales, this.event.products);
        this._subTotal = this.pricingService.subTotal(this.AllSales);
        // this.updateProductSales(this.AllSales);
        this.updateProductSales(_newSales);
    }

    async displayOverSellInventoryPopup(): Promise<boolean> {
        var overSellInventory: boolean = false;
        await swal
            .fire({
                title: 'Are you sure?',
                text: 'This will oversell existing inventory for this item and increment it by 1',
                type: 'warning',
                showCancelButton: true,
                confirmButtonText: 'Yes',
                cancelButtonText: 'No',
            })
            .then((result) => {
                if (result.value) {
                    overSellInventory = true;
                } else if (result.dismiss === swal.DismissReason.cancel) {
                    overSellInventory = false;
                }
            });
        return overSellInventory;
    }

    async packageSelected() {
        let packageMatched = this.packages.find((x) => x.id === this.packageSale.productId);
        this.packageSale = new ProductSaleEditDto({
            id: uuidv4(),
            productId: this.packageSale.productId,
            saleName: !!packageMatched ? packageMatched.name : undefined,
            quantity: 1,
            salesPrice: packageMatched.currentPrice,
            discountAmount: 0,
            productType: EnumProductType.Package,
            productSaleId: '',
            serviceFee: packageMatched.serviceFee,
            serviceFeePercentage: packageMatched.serviceFeePercentage,
            taxationFeePercentage: packageMatched.taxationFeePercentage,
            hasReceipt: false,
            productTags: '',
        });

        console.log('selected ', this.AllSales, this.productSalesSubject);

        this.processChanges();
    }

    async toggleSelected($event: any, id: string) {
        if (this.isSelected(id)) {
            _.remove(this.selectionSales, (sale) => sale.productId === id);
        } else {
            let selectionMatched = this.selections.find((x) => x.id === id);
            if (selectionMatched.maximumCapacityReached) {
                var oversellInventory = await this.displayOverSellInventoryPopup();
                if (!oversellInventory) {
                    $event.srcElement.checked = false;
                    return;
                }
            }
            this.selectionSales.push(
                new ProductSaleEditDto({
                    id: uuidv4(),
                    productId: id,
                    saleName: !!selectionMatched ? selectionMatched.name : undefined,
                    quantity: 1,
                    salesPrice: selectionMatched.currentPrice,
                    discountAmount: 0,
                    productType: EnumProductType.Selection,
                    productSaleId: '',
                    serviceFee: selectionMatched.serviceFee,
                    serviceFeePercentage: selectionMatched.serviceFeePercentage,
                    taxationFeePercentage: selectionMatched.taxationFeePercentage,
                    hasReceipt: false,
                    productTags: '',
                })
            );
        }
        this.processChanges();
    }

    selectionSale(productId: string): ProductSaleEditDto | undefined {
        return this.selectionSales.find((x) => x.productId === productId);
        // return this.productSales.find(x => x.productId === productId);
    }

    isSelected(productId: string): boolean {
        return !!this.selectionSale(productId);
    }

    onQuantityChange(productId: string) {
        console.log('quantity changed', productId);
        this.processChanges();
    }

    calcSales(registrant: RegistrantDto) {
        console.log('calcSales');
        this.registrant = registrant;
        this.packageSale = null;
        this.selectionSales = new Array<ProductSaleEditDto>();
        this.serviceFeeSales = new Array<ProductSaleEditDto>();
        this.taxationFeeSales = new Array<ProductSaleEditDto>();
        this.productSales = new Array<ProductSaleEditDto>();
        if (this.registrant.salesLedger) {
            let packageSale = this.registrant.salesLedger.productSales
                .filter((s) => !s.isDeleted)
                .find((sale) => !!sale.package);
            if (packageSale) {
                this.packageSale = ProductSaleEditDto.fromJS(packageSale.toJSON()); //copy
                this.packageSale.productId = packageSale.package.id;
            } else {
                this.packageSale = new ProductSaleEditDto();
                this.packageSale.productId = '';
            }

            let selectionSales = this.registrant.salesLedger.productSales
                .filter((s) => !s.isDeleted)
                .filter((sale) => !!sale.selection);
            selectionSales.forEach((sale) => {
                let editDto = ProductSaleEditDto.fromJS(sale.toJSON()); //copy
                editDto.productId = sale.selection.id;
                this.selectionSales.push(editDto);
            });

            let _serviceFeeSales = this.registrant.salesLedger.productSales
                .filter((s) => !s.isDeleted)
                .filter((s) => s.productType == EnumProductType.ServiceFee);
            _serviceFeeSales.forEach((sale) => {
                let editDto = ProductSaleEditDto.fromJS(sale.toJSON()); //copy
                editDto.saleName = sale.name;

                this.serviceFeeSales.push(editDto);
            });
            let _taxationFeeSales = this.registrant.salesLedger.productSales
                .filter((s) => !s.isDeleted)
                .filter((s) => s.productType == EnumProductType.TaxationFee);
            _taxationFeeSales.forEach((sale) => {
                let editDto = ProductSaleEditDto.fromJS(sale.toJSON()); //copy
                editDto.saleName = sale.name;

                this.taxationFeeSales.push(editDto);
            });
            console.log('data set');
        }
    }

    get totalPrice(): number {
        // return this._subTotal;
        // return +(this.pricingService.grandTotal(this.AllSales)).toFixed(2);
        return +this.pricingService.subTotal(this.AllSales).toFixed(2);
    }
    get taxesAndFees(): number {
        // return this.pricingService.taxesandfees(this.AllSales);
        var s = this.displayServiceFee;
        var t = this.displayTaxationFee;
        console.log('taxes and fees', s, t);
        return +(s + t).toFixed(2);
    }
    get GrandTotal(): number {
        return +(this.totalPrice + this.taxesAndFees).toFixed(2);
    }
    get displayServiceFee() {
        var r = this.pricingService.displayServiceFee(this.event.settings, this.AllSales, this.event.products);
        // console.log('displayServiceFee', r);
        return r;
    }
    get displayTaxationFee() {
        var r = this.pricingService.displayTaxationFee(this.event.settings, this.AllSales, this.event.products);
        // console.log('displayTaxationFee', r);
        return r;
    }
    private fetchData(): Observable<any[]> {
        const packagesObservable = this._eventService.getPackagesForDisplay(this.event.id);
        const selectionsObeservable = this._eventService.getSelectionsForDisplay(this.event.id);

        return forkJoin([packagesObservable, selectionsObeservable]);
    }

    show(registrant: RegistrantDto): void {
        // Subscribe to the product sales data stream when the modal is opened
        this.productSalesSubscription = this.productSales$.subscribe((data) => {
            //this.productSales = data;
            // console.log('Product sales data changed:', this.productSales, data);
            this.productSales = data;
            this.packageSale = data.find((p) => p.productType == EnumProductType.Package);
            this.selectionSales = data.filter((p) => p.productType == EnumProductType.Selection);
            this.serviceFeeSales = data.filter((p) => p.productType == EnumProductType.ServiceFee);
            this.taxationFeeSales = data.filter((p) => p.productType == EnumProductType.TaxationFee);
        });

        this.loading = true;
        this.active = true;
        this.modal.show();
        var _this = this;

        this.fetchData()
            .pipe(
                finalize(() => {
                    this.loading = false;
                })
            )
            .subscribe(([p, s]) => {
                _this.packages = p.sort((a, b) =>
                    a.displayOrder ? a.displayOrder - b.displayOrder : a.name.localeCompare(b.name)
                );
                _this.selections = s.sort((a, b) =>
                    a.displayOrder ? a.displayOrder - b.displayOrder : a.name.localeCompare(b.name)
                );

                this.calcSales(registrant);
            });
    }

    save(): void {
        var _this = this;
        this.saving = true;
        this._registrantService
            .putProductSales(this.registrant.id, this.pricingService.sanitizeProductSaleEditDtoForPost(_this.AllSales))
            .pipe(
                finalize(() => {
                    this.saving = false;
                })
            )
            .subscribe((newSales) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(newSales);
                this.active = false;
                this.modal.hide();
            });
    }

    close(): void {
        if (!this.productForm.pristine) {
            this.message.confirm('You will lose data on this form', 'Really Close?', (isConfirmed) => {
                if (isConfirmed) {
                    this.active = false;
                    this.modal.hide();
                    // Safely unsubscribe from the product sales data stream to prevent memory leaks
                    if (!!this.productSalesSubscription) this.productSalesSubscription.unsubscribe();
                }
            });
        } else {
            this.active = false;
            this.modal.hide();
        }
    }
}
