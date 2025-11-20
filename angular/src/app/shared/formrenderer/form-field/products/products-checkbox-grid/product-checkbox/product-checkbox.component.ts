import { Component, OnChanges, forwardRef, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { FormFieldComponent } from '../../../form-field.component';
import { NG_VALUE_ACCESSOR, ControlValueAccessor, FormGroup, FormControl, Validators } from '@angular/forms';
import { FieldDto, ProductSaleEditDto } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';

@Component({
    selector: '[product-checkbox-tr]',
    templateUrl: './product-checkbox.component.html',
    styleUrls: ['./product-checkbox.component.css'],
    changeDetection: ChangeDetectionStrategy.Default, //for promo codes
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => ProductCheckboxComponent),
            multi: true,
        }
    ]
})
export class ProductCheckboxComponent extends FormFieldComponent implements ControlValueAccessor, OnInit, OnDestroy {

    formGroup = new FormGroup({
        selected: new FormControl(false),
        quantity: new FormControl(1, Validators.required),
    });

    get selected() { return this.formGroup.get('selected'); }
    get quantity() { return this.formGroup.get('quantity'); }

    sub: Subscription;

    onChange;
    onTouched;

    writeValue(sale: ProductSaleEditDto): void {
        if (sale) {
            this.selected.setValue(true, { emitEvent: false });
            this.quantity.setValue(sale.quantity, { emitEvent: false });
        } else {
            this.selected.reset(false, { emitEvent: false });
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
        this.sub = this.formGroup.valueChanges.subscribe(value => {
            if (value && value.selected) {
                let productId = this.field.description.packageId || this.field.description.selectionId;
                let product = this.renderedForm.product(productId);

                this.onChange(new ProductSaleEditDto({
                    id: '',
                    productId: productId,
                    saleName: this.field.name(),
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
