import { Injectable } from '@angular/core';

import { FormRendererService } from './form-renderer.service';
import { RenderedForm, RenderedProduct } from '@app/shared/formrenderer/rendered-form';
import { ShoppingCartService, RegistrantBasket } from '@app/shared/formrenderer/shopping-cart.service';

import * as _ from 'lodash';
import { Subscription } from 'rxjs';
import { ActionOnMaximumReached } from '@shared/service-proxies/service-proxies';
import { filter } from 'rxjs/operators';

// A service for respecting product inventory levels
@Injectable()
export class InventoryService {

    renderedForm: RenderedForm;

    subs: Subscription[] = [];

    constructor(
        private _formRendererService: FormRendererService,
        private _shoppingCartService: ShoppingCartService
    ) {

        this._formRendererService.renderedForm$
            .subscribe(form => {
                this.renderedForm = form;
                this.respectInventory(form);
            });
    }

    public doInventoryRules() {
        let form = this.renderedForm;

        form.products.forEach(product => {
            if (product.soldOut && !product.inventoryRuleUsed) {
                doRuleAction(product);
                product.inventoryRuleUsed = true;
            }
            if (!product.soldOut && product.inventoryRuleUsed) {
                revertRuleAction(product);
                product.inventoryRuleUsed = false;
            }
        });

        function doRuleAction(product: RenderedProduct) {
            let fields = form.allFields.filter(f => f.description.packageId === product.id || f.description.selectionId === product.id);
            fields.forEach(field => {
                switch (product.actionOnMaximumCapacityReached) {
                    case ActionOnMaximumReached.Hide:
                        field.hideSticky = true;
                        field.hide();
                        break;
                    case ActionOnMaximumReached.Disable:
                        field.disableSticky = true;
                        field.disable();
                        break;
                    case ActionOnMaximumReached.Waitlist:
                        product.waitlistEnabled = true;
                        break;
                }
            });
        }

        function revertRuleAction(product: RenderedProduct) {
            let fields = form.allFields.filter(f => f.description.packageId === product.id || f.description.selectionId === product.id);
            fields.forEach(field => {
                switch (product.actionOnMaximumCapacityReached) {
                    case ActionOnMaximumReached.Hide:
                        field.hideSticky = false;
                        field.show();
                        break;
                    case ActionOnMaximumReached.Disable:
                        field.disableSticky = false;
                        field.enable();
                        break;
                    case ActionOnMaximumReached.Waitlist:
                        product.waitlistEnabled = false;
                        break;
                }
            });
        }
    }


    private respectInventory(form: RenderedForm): any {
        let service = this;

        this.subs.forEach(sub => sub.unsubscribe());
        this.subs = [];

        service.doInventoryRules();

        this.subs.push(
            this._shoppingCartService.registrantChanged$.subscribe(registrantBasket => {
                calculateInventoryLevels(registrantBasket);
                service.doInventoryRules();
            })
        );

        this.subs.push(
            this._shoppingCartService.registrantDeleted$.subscribe(registrantBasket => {
                calculateInventoryLevels();
                service.doInventoryRules();
            })
        );

        // Implemented to work with SharedMaxes
        function calculateInventoryLevels(currentRegistrant?: RegistrantBasket) {
            let productsWithInventoryConcerns = service.renderedForm.products.filter(p => p.fromServer.capacityAvailable !== null);
            let grouping = _.groupBy(productsWithInventoryConcerns, p => p.inventoryId);
            Object.keys(grouping).forEach(inventoryId => {
                let products = service.renderedForm.products.filter(p => p.inventoryId === inventoryId);
                let firstProduct = products[0]; //get data from the first one
                let count = _.sumBy(
                    service._shoppingCartService.allSales.filter(s => products.some(p => p.id === s.productId)),
                    s => s.quantity);
                let capacityAvailable = firstProduct.fromServer.capacityAvailable - count;
                products.forEach(p => p.capacityAvailable = capacityAvailable);
            });
        }

    }

}
