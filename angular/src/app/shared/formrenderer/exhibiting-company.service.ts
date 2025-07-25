import { Injectable } from '@angular/core';

import { FormRendererService } from './form-renderer.service';
import { ShoppingCartService } from './shopping-cart.service';

import * as _ from 'lodash';
import { RenderedForm, RenderedProduct } from '@app/shared/formrenderer/rendered-form';
import { AllotmentDto, ActionOnMaximumReached } from '@shared/service-proxies/service-proxies';
import { InventoryService } from '@app/shared/formrenderer/inventory.service';
import { Subscription } from 'rxjs';

//keep track of counts and increment or decrement allotmentsUsed

@Injectable()
export class ExhibitingCompanyService {

    renderedForm: RenderedForm;

    allotments: ProductAllotment[] = [];

    subs: Subscription[] = [];

    constructor(
        private formRendererService: FormRendererService,
        private shoppingCart: ShoppingCartService,
        private inventoryService: InventoryService
    ) {
        this.formRendererService.renderedForm$.subscribe(form => this.initialize(form));
    }

    initialize(form: RenderedForm) {

        this.subs.forEach(sub => sub.unsubscribe());
        this.subs = [];

        if (form.exhibitingCompany) {
            this.renderedForm = form;
            this.prefillFields();

            this.shoppingCart.multiRegDiscountEnabled = false;

            this.allotments = this.renderedForm.exhibitingCompany.allotmentsWithRegistrants.map(a => {
                let allotment = new ProductAllotment();
                let productsToApplyAllotments = this.renderedForm.products
                    .filter(p => a.exhibitingCompanyAllotment.packages.some(pa => p.id === pa.id));
                allotment.products = productsToApplyAllotments
                    .map(p => ({
                        product: p,
                        originalPrice: p.currentPrice
                    }));
                if (a.exhibitingCompanyAllotment.allotment.purchaseMaximum) {
                    //set inventory properties to respect max
                    productsToApplyAllotments.forEach(p => {
                        let max = a.exhibitingCompanyAllotment.allotment.freeItems +
                            a.exhibitingCompanyAllotment.allotment.purchaseMaximum;
                        p.capacityAvailable = p.fromServer.capacityAvailable = max - a.registrants.length;
                        p.actionOnMaximumCapacityReached = ActionOnMaximumReached.Hide;
                    });
                }
                allotment.allotment = a.exhibitingCompanyAllotment.allotment;
                allotment.allotmentsUsed = a.freeRegistrantsCount;
                allotment.originalAllotmentsUsed = allotment.allotmentsUsed;
                return allotment;
            });

            let packagesWithoutAllotments = this.renderedForm.products
                .filter(p => p.isPackage &&
                    !this.allotments.some(a => a.products.some(pa => pa.product.id === p.id))
                );
            packagesWithoutAllotments.forEach(p => {
                //disable by setting inventory available to zero
                p.capacityAvailable = p.fromServer.capacityAvailable = 0;
                p.actionOnMaximumCapacityReached = ActionOnMaximumReached.Hide;
            });

            this.applyAllotments();
            this.inventoryService.doInventoryRules();

            this.subs.push(
                this.shoppingCart.productSales$.subscribe(() => {
                    this.calculateAllotmentsUsed();
                })
            );

            //wait until new registrant to apply allotments and change display
            this.subs.push(
                this.shoppingCart.registrantChanged$.subscribe(registrantBasket => {
                    let packageSale = registrantBasket.registrant.productSales.find(s => this.renderedForm.isPackage(s));
                    let currentRegistrantPackageId = packageSale && packageSale.productId;
                    this.applyAllotments(currentRegistrantPackageId);
                    this.prefillFields();
                })
            );

            this.subs.push(
                this.shoppingCart.registrantDeleted$.subscribe(registrantBasket => {
                    this.calculateAllotmentsUsed();
                    this.applyAllotments();
                })
            );
        }
    }

    prefillFields() {
        let exhibitingCompany = this.renderedForm && this.renderedForm.exhibitingCompany;

        let applyData = (binding: string, value: any) => {
            if (value) {
                let field = this.renderedForm.allFields.find(f => f.binding === binding);
                if (field) {
                    field.control.setValue(value);
                }
            }
        };

        if (exhibitingCompany) {
            this.renderedForm.groupReceiptEmailAddress.setValue(this.renderedForm.exhibitingCompany.emailAddress);
            applyData('companyName', exhibitingCompany.companyName);
            applyData('phoneNumber', exhibitingCompany.phoneNumber && exhibitingCompany.phoneNumber.e164);
            applyData('address', exhibitingCompany.address);
        }

    }

    calculateAllotmentsUsed() {
        // we should only do this if if the shopping cart is being commited

        // console.log(
        //     'calculateAllotmentsUsed - update the allotments used count for each allotment based on the shopping cart sales'
        // );

        this.allotments.forEach(allotment => {
            allotment.allotmentsUsed = allotment.originalAllotmentsUsed +
                this.shoppingCart.allSales
                    .filter(sale => allotment.products.some(p => sale.productId === p.product.id)).length;
        });
    }

    applyAllotments(currentRegistrantPackageId?: string) {
        this.allotments.forEach(allotment => {
            if (allotment.allotmentsAvailable > 0) {
                allotment.products.forEach(p => p.product.currentPrice = 0);
            } else {
                allotment.products.forEach(p => p.product.currentPrice = p.originalPrice);
            }

            if (allotment.allotment.purchaseMaximum) {

            }
        });

        if (currentRegistrantPackageId) {
            let currentRegistrantHasAllotmentAlready = this.allotments.find(a => a.products.some(p => p.product.id === currentRegistrantPackageId));
            if (currentRegistrantHasAllotmentAlready) {
                currentRegistrantHasAllotmentAlready.products.forEach(p => p.product.currentPrice = 0);
            }
        }
    }

}

export class ProductAllotment {
    products: {
        product: RenderedProduct,
        originalPrice: number
    }[];
    originalAllotmentsUsed: number;
    allotment: AllotmentDto;
    allotmentsUsed: number;

    get allotmentsAvailable(): number { return this.allotment.freeItems - this.allotmentsUsed; }
}
