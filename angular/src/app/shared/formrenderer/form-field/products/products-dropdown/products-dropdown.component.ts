import { Component, OnInit, forwardRef, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormGroup, FormControl, Validators } from '@angular/forms';
import { FormFieldComponent } from '../../form-field.component';
import { ProductSaleEditDto, FieldDto } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';

@Component({
    selector: 'products-dropdown',
    templateUrl: './products-dropdown.component.html',
    styleUrls: ['./products-dropdown.component.css'],
    changeDetection: ChangeDetectionStrategy.Default, //for promo codes and child visibility
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => ProductsDropdownComponent),
            multi: true,
        }
    ]
})
export class ProductsDropdownComponent extends FormFieldComponent implements ControlValueAccessor, OnInit, OnDestroy {

    productType: number; //0 for package, 1 for selection

    formGroup = new FormGroup({
        productId: new FormControl(),
        quantity: new FormControl(1, Validators.required),
    });

    get productId() { return this.formGroup.get('productId'); }
    get quantity() { return this.formGroup.get('quantity'); }

    get selectedChildDescription(): FieldDto { return this.field &&
        this.field.description &&
        this.field.description.children.find(c => this.productType === 0 ? c.packageId === this.productId.value : c.selectionId === this.productId.value);
    }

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

    ngOnDestroy() {
        this.sub.unsubscribe();
    }
}
