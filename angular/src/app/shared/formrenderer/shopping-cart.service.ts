import { Injectable, Injector } from '@angular/core';

import { RegistrantCreateDto, ProductSaleEditDto, FormSubmissionDto, RegistrantOtherFieldDto, PhoneNumberEditDto, AddressEditDto, DemographicItemAnswerInRegistrantDto, DemographicItemAnswer, PaymentInformationDto } from '@shared/service-proxies/service-proxies';
import { RenderedForm } from './rendered-form';
import { IFormField } from '@app/shared/formrenderer/controls/IFormField';
import { PricingService } from '@shared/common/pricing/pricing.service';

import * as _ from 'lodash';
import { Subject, Subscription } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';

export class RegistrantBasket {
    id: any; //used for uniqueness in cart
    rawValue: any = {}; //used for resetting form
    boundValues: RegistrantCreateDto = new RegistrantCreateDto(); //used for binding values
    get registrant(): RegistrantCreateDto { //what we will send to the server
        if (!this.boundValues) {
            return undefined;
        }
        let dto = _.cloneDeep(this.boundValues);

        //filter arrays with empty or null values
        for (let key in dto) {
            if (Array.isArray(dto[key])) {
                dto[key] = dto[key].filter(item => item);
            }
        }

        return RegistrantCreateDto.fromJS(dto);
    }

    get firstLastName(): string {
        return this.registrant &&
            (this.registrant.firstName ? this.registrant.firstName + ' ' : '') +
            (this.registrant.lastName ? this.registrant.lastName : '');
    }

    get fullName(): string {
        return this.registrant &&
            (this.registrant.prefix ? this.registrant.prefix + ' ' : '') +
            (this.registrant.firstName ? this.registrant.firstName + ' ' : '') +
            (this.registrant.lastName ? this.registrant.lastName + ' ' : '') +
            (this.registrant.credentials ? ', ' + this.registrant.credentials : '');
    }

    totalPrice(sale: ProductSaleEditDto): number {
        return Math.max(0, (sale.salesPrice - (sale.discountAmount || 0)) * sale.quantity);
    }

    get total(): number {
        if (!this.registrant) {
            return 0;
        }
        return _.sumBy(this.registrant.productSales, s => this.totalPrice(s));
    }
}

@Injectable()
export class ShoppingCartService {

    renderedForm: RenderedForm;

    registrants = new Array<RegistrantBasket>();

    currentRegistrant: RegistrantBasket;

    private registrantChanged = new Subject<RegistrantBasket>();
    public registrantChanged$ = this.registrantChanged.asObservable();

    private registrantDeleted = new Subject<RegistrantBasket>();
    public registrantDeleted$ = this.registrantDeleted.asObservable();

    private productSales = new Subject<ProductSaleEditDto[]>();
    public productSales$ = this.productSales.asObservable();

    get allSales(): ProductSaleEditDto[] { return _.flatMap(this.registrants.filter(r => r.registrant.productSales), r => r.registrant.productSales); }

    private registrantValuesChanged = new Subject<RegistrantCreateDto>();
    public registrantValuesChanged$ = this.registrantValuesChanged.asObservable();

    multiRegDiscountEnabled = true;

    otherFields = new Array<RegistrantOtherFieldDto>(); //other fields we will append to the payload for each registrant

    subs: Subscription[] = [];

    private _pricingService: PricingService;

    constructor(private injector: Injector) {
        // Use injector to get PricingService to avoid circular dependency issues
        this._pricingService = this.injector.get(PricingService);
    }

    initialize(form: RenderedForm) {
        let service = this;

        this.subs.forEach(sub => sub.unsubscribe());
        this.subs = [];

        this.renderedForm = form;
        this.reset();

        //bind field values to registrant
        form.allFields
            .filter(f => f.binding)
            .forEach(f => {
                bindFieldToRegistrant(f, f.control.value);
                this.subs.push(
                    f.control.valueChanges.subscribe(value => {
                        bindFieldToRegistrant(f, value);
                        service.registrantValuesChanged.next(service.currentRegistrant.registrant);
                    })
                );
            });

        function bindFieldToRegistrant(field: IFormField, value: any) {
            if (field.binding.indexOf('products') >= 0) { //special binding case
                service.calculateShoppingCart();
            } else if (field.binding.indexOf('otherPhoneNumbers') >= 0) { //special binding case
                // Handle otherPhoneNumbers as an array
                if (!service.currentRegistrant.boundValues.otherPhoneNumbers) {
                    service.currentRegistrant.boundValues.otherPhoneNumbers = [];
                }
                
                // Extract the field type from the field name (e.g., "Mobile Phone", "Work Phone", etc.)
                let phoneType = field.name();
                
                // Find existing phone number of the same type
                let existingIndex = service.currentRegistrant.boundValues.otherPhoneNumbers.findIndex(p => p.type === phoneType);
                
                if (value) {
                    let phoneNumberDto = new PhoneNumberEditDto({
                        type: phoneType,
                        number: value
                    });
                    
                    if (existingIndex >= 0) {
                        // Update existing phone number
                        service.currentRegistrant.boundValues.otherPhoneNumbers[existingIndex] = phoneNumberDto;
                    } else {
                        // Add new phone number
                        service.currentRegistrant.boundValues.otherPhoneNumbers.push(phoneNumberDto);
                    }
                } else if (existingIndex >= 0) {
                    // Remove phone number if value is empty/null
                    service.currentRegistrant.boundValues.otherPhoneNumbers.splice(existingIndex, 1);
                }
            } else if (field.binding.indexOf('otherAddresses') >= 0) { //special binding case
                let obj = value ? new AddressEditDto({
                    type: field.name(),
                    address: value
                }) : null;
                _.set(service.currentRegistrant.boundValues, field.binding, obj);
            } else if (field.binding.indexOf('otherFields') >= 0) { //special binding case
                let obj = value ? new RegistrantOtherFieldDto({
                    key: field.name(),
                    value: value.toString(), //important to cast to string for otherField dto
                    type: field.description.type
                }) : null;
                _.set(service.currentRegistrant.boundValues, field.binding, obj);
            } else {
                _.set(service.currentRegistrant.boundValues, field.binding, value);
            }
        }
    }

    reset() {
        this.registrants = [];
        let newRegistrant = new RegistrantBasket();
        newRegistrant.id = uuidv4();
        this.registrants.push(newRegistrant);
        this.currentRegistrant = newRegistrant;
    }


    totalPrice(sale: ProductSaleEditDto): number {
        return Math.max(0, (sale.salesPrice - (sale.discountAmount || 0)) * sale.quantity);
    }

    calculateShoppingCart() {
        let applyDiscount = (sale: ProductSaleEditDto) => {
            if (!sale) {
                return undefined;
            } else {
                let product = this.renderedForm.product(sale.productId);
                sale.discountAmount = product.discountAmount || 0;
                return sale;
            }
        };

        let salesFields = this.renderedForm.allFields
            .filter(f => f.binding && f.binding.indexOf('products') >= 0)
            .filter(f => f.control.valid)
            .filter(f => f.control.value)
            .map(f => f.control.value) as ProductSaleEditDto[];

        this.currentRegistrant.boundValues.productSales = salesFields.map(s => applyDiscount(s));

        this.productSales.next(this.currentRegistrant.boundValues.productSales);
    }

    getSubmissionDto() {
        return new FormSubmissionDto({
            registrants: this.registrants.map(r => {
                let registrant = RegistrantCreateDto.fromJS(r.registrant);
                registrant.otherFields = this.otherFields ?
                    (registrant.otherFields || []).concat(this.otherFields) :
                    registrant.otherFields;
                
                // Sanitize product sales to ensure empty id fields are set to null instead of empty string
                if (registrant.productSales && registrant.productSales.length > 0) {
                    registrant.productSales = this._pricingService.sanitizeProductSaleEditDtoForPost(registrant.productSales);
                }
                
                return registrant;
            }),
            registrantId: undefined,
            paymentInformation: new PaymentInformationDto({ 
                paymentMethod: 0, 
                paymentAmount: 0,
                payment_method_token: undefined,
                purchaseOrderNumber: undefined
            }),
            exhibitingCompanyId: undefined,
            groupReceiptEmailAddress: undefined
        });
    }

    newRegistrant() {
        let newRegistrant = new RegistrantBasket();
        newRegistrant.id = uuidv4();
        this.registrants.push(newRegistrant);
        this.currentRegistrant.rawValue = this.renderedForm.getRawValue();
        this.currentRegistrant = newRegistrant;
        if (this.renderedForm) {
            this.renderedForm.resetForm();
        }

        //copy some fields over from current registrant
        let applyData = (binding: string, value: any) => {
            if (value) {
                let field = this.renderedForm.allFields.find(f => f.binding === binding);
                if (field) {
                    field.control.setValue(value);
                }
            }
        };

        let lastRegistrant = this.registrants[this.registrants.length - 2];
        applyData('companyName', lastRegistrant.registrant.companyName);
        applyData('phoneNumber', lastRegistrant.registrant.phoneNumber);
        applyData('address', lastRegistrant.registrant.address);

        this.registrantChanged.next(newRegistrant);
    }

    deleteRegistrant(registrant: RegistrantBasket) {
        if (this.currentRegistrant === registrant) {
            let lastRegistrantThatIsNotMe = _.findLast(this.registrants, r => this.currentRegistrant !== r);
            this.editRegistrant(lastRegistrantThatIsNotMe);
        }

        _.pull(this.registrants, registrant);
        this.registrantDeleted.next(registrant);
    }

    editRegistrant(registrant: RegistrantBasket) {
        this.currentRegistrant.rawValue = this.renderedForm.getRawValue();
        this.currentRegistrant = registrant;
        if (this.renderedForm) {
            this.renderedForm.resetForm(registrant.rawValue);
        }
        this.registrantChanged.next(registrant);
    }

    get grandSubTotal(): number {
        return this.registrants ?
            this.registrants.reduce((prev, cur) => prev + cur.total, 0)
            : 0;
    }

    get anyProductQuantities(): boolean {
        return _.flatMap(
            this.registrants.filter(r => r.registrant.productSales),
            r => r.registrant.productSales).some(s => s.quantity > 1
            );
    }
    // DISCOUNTS

    get anyProductDiscountApplied(): boolean {
        return _.flatMap(
            this.registrants.filter(r => r.registrant.productSales),
            r => r.registrant.productSales).some(s => s.discountAmount > 0
            );
    }

    get multiRegDiscount(): number | null {

        if (!this.multiRegDiscountEnabled) {
            return null;
        }
        if (this.anyProductDiscountApplied) { //important business rule.
            return null;
        }

        let paidPackageSales = this.allSales.filter(s => this.renderedForm.isPackage(s) && this.totalPrice(s) > 0);
        let packagesTotal = _.sumBy(this.allSales, s => this.renderedForm.isPackage(s) ? this.totalPrice(s) : 0);

        let discountPercent = 0;
        switch (paidPackageSales.length) {
            case 2:
                discountPercent = this.renderedForm.settings.multiRegPackageDiscountFor2;
                break;
            case 3:
                discountPercent = this.renderedForm.settings.multiRegPackageDiscountFor3;
                break;
            case 4:
                discountPercent = this.renderedForm.settings.multiRegPackageDiscountFor4;
                break;
            case 5:
                discountPercent = this.renderedForm.settings.multiRegPackageDiscountFor5;
                break;
            case 6:
                discountPercent = this.renderedForm.settings.multiRegPackageDiscountFor6;
                break;
            case 7:
                discountPercent = this.renderedForm.settings.multiRegPackageDiscountFor7;
                break;
            case 8:
                discountPercent = this.renderedForm.settings.multiRegPackageDiscountFor8;
                break;
            case 9:
                discountPercent = this.renderedForm.settings.multiRegPackageDiscountFor9;
                break;
            case 10:
                discountPercent = this.renderedForm.settings.multiRegPackageDiscountFor10;
                break;
            default:
        }

        return +(packagesTotal * (discountPercent / 100)).toFixed(2); //+ converts to number
    }

    //END DISCOUNTS

    get applicationFee(): number {
        return this.grandSubTotal ?
            (this.renderedForm.stripeApplicationFee * this.registrants.length) + (this.renderedForm.stripeApplicationFeePercentage / 100 * this.grandSubTotal) :
            0;
    }
    get applicationFeeLabel(): string {
        return this.renderedForm.stripeApplicationFeeLabel;
    }

    get grandTotal(): number {
        return this.grandSubTotal + this.applicationFee - this.multiRegDiscount;
    }

    get hasProducts(): boolean {
        return this.registrants.filter(r => r.registrant.productSales).some(r => r.registrant.productSales.length > 0);
    }
    get hasBalance(): boolean { return this.grandTotal > 0; }

}
