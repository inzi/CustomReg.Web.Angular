import { Component, OnChanges, forwardRef, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormControl, Validators, FormGroup } from '@angular/forms';
import { FormFieldComponent } from '../../form-field.component';
import { ProductDisplayDto, PricingPeriodPricesDisplayDto, ProductSaleEditDto, DateWithTextFieldOutput } from '@shared/service-proxies/service-proxies';

import { DateTime } from 'luxon';
import * as _ from 'lodash';
import { Subscription } from 'rxjs';
import { RenderedProduct } from '@app/shared/formrenderer/rendered-form';

class PricingPeriodDisplay {
    id: string;
    isCurrentPricingPeriod: boolean;
    description: string;
    endTime: DateTime;
}

@Component({
    selector: 'products-radio-grid',
    templateUrl: './products-radio-grid.component.html',
    styleUrls: ['./products-radio-grid.component.css'],
    changeDetection: ChangeDetectionStrategy.Default, //for promo codes and child visibility
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => ProductsRadioGridComponent),
            multi: true,
        }
    ],
})
export class ProductsRadioGridComponent extends FormFieldComponent implements ControlValueAccessor, OnInit, OnChanges, OnDestroy {

    products: RenderedProduct[];

    productType: number; //0 for package, 1 for selection

    allPricingPeriods: PricingPeriodDisplay[] = [];
    currentPricingPeriodId: string;

    showPricingPeriodLayout = false;

    formGroup = new FormGroup({
        productId: new FormControl(),
        quantity: new FormControl(1, Validators.required),
    });

    get productId() { return this.formGroup.get('productId'); }
    get quantity() { return this.formGroup.get('quantity'); }

    sub: Subscription;

    onChange;
    onTouched;

    writeValue(sale: ProductSaleEditDto): void {
        if (sale) {
            this.productId.setValue(sale.productId, { emitEvent: false });
            this.quantity.setValue(sale.quantity, { emitEvent: false });
        } else {
            this.productId.reset(null, { emitEvent: false });
            this.quantity.reset(1, { emitEvent: false });
        }
    }
    registerOnChange(fn: any): void {
        this.onChange = fn;
    }
    registerOnTouched(fn: any): void {
        this.onTouched = fn;
    }
    setDisabledState(isDisabled: boolean): void {
        isDisabled ? this.formGroup.disable() : this.formGroup.enable();
    }

    ngOnInit() {
        let firstProduct = this.field.description.children[0];
        this.productType = firstProduct && firstProduct.selectionId ? 1 : 0; //infer product type

        this.sub = this.formGroup.valueChanges.subscribe(value => {
            let productId = this.productId.value;
            if (productId) {
                let selectedChild = this.field.children.find(c => c.description.packageId === productId || c.description.selectionId === productId);
                let product = this.renderedForm.product(productId);

                this.onChange(new ProductSaleEditDto({
                    id: '',
                    productId: productId,
                    saleName: selectedChild.name(),
                    quantity: this.quantity.value || 1,
                    salesPrice: product.currentPrice,
                    discountAmount: product.discountAmount,
                    productType: 0, // EnumProductType.Package
                    productTags: undefined,
                    productSaleId: undefined,
                    serviceFeePercentage: 0,
                    serviceFee: 0,
                    taxationFeePercentage: 0,
                    hasReceipt: false
                }));
            } else {
                this.onChange(null);
            }
        });
    }

    ngOnChanges() {
        this.products = this.field.description.children.map(child => this.renderedForm.product(child.packageId || child.selectionId));
        this.getPricingPeriods();
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
    }

    getPricingPeriods() {
        let productsWithPricingPeriods = this.products.filter(p => p.usePricingPeriods);
        if (productsWithPricingPeriods.length) {
            this.currentPricingPeriodId = productsWithPricingPeriods && productsWithPricingPeriods[0].currentPricingPeriodPrice.id;
            let allPricingPeriodPrices = _.flatMap(productsWithPricingPeriods, p => p.pricingPeriodPrices);
            let group = _.groupBy(allPricingPeriodPrices, p => p.id);

            if (this.field.description.showFuturePrices || this.field.description.showPastPrices) {
                this.showPricingPeriodLayout = true;

                this.allPricingPeriods = Object.keys(group)
                    .map(key => ({
                        id: key,
                        isCurrentPricingPeriod: key === this.currentPricingPeriodId,
                        description: group[key][0].description,
                        endTime: group[key][0].endTime,
                        endTimeFixedToEventMilestone: group[key][0].endTimeFixedToEventMilestone
                    }))
                    .filter(pricingPeriod => { //whether or not we are displaying this pricing period
                        return pricingPeriod.isCurrentPricingPeriod ||
                            (this.field.description.showFuturePrices && (pricingPeriod.endTime >= DateTime.now() || !pricingPeriod.endTime)) ||
                            (this.field.description.showPastPrices && pricingPeriod.endTime && pricingPeriod.endTime < DateTime.now());
                    })
                    .sort((a, b) => {
                        if (a.endTimeFixedToEventMilestone) { return 1; }
                        if (b.endTimeFixedToEventMilestone) { return -1; }

                        if (!a.endTime && !b.endTime) { return 0; }
                        if (!a.endTime) { return -1; }
                        if (!b.endTime) { return 1; }

                        //return moment(a.endTime).diff(moment(b.endTime));
                        return a.endTime.diff(b.endTime).toMillis();
                    });
            }
        } else {
            this.showPricingPeriodLayout = false;
        }
    }


    public productPrice(product: RenderedProduct, pricingPeriod: PricingPeriodDisplay): number {
        let pricingPeriodPrice = product.pricingPeriodPrices
            .find(ppp => ppp.id === pricingPeriod.id);
        return (pricingPeriodPrice && pricingPeriodPrice.basePrice) || product.currentPrice;
    }
}


