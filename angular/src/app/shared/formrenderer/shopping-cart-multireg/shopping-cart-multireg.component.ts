import { Component, Injector, ChangeDetectionStrategy } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

import { ShoppingCartService, RegistrantBasket } from '../shopping-cart.service';
import { NavigationService } from '../navigation.service';

@Component({
    selector: 'app-shopping-cart-multireg',
    templateUrl: './shopping-cart-multireg.component.html',
    styleUrls: ['./shopping-cart-multireg.component.css'],
    changeDetection: ChangeDetectionStrategy.Default
})
export class ShoppingCartMultiregComponent extends AppComponentBase {

    constructor(
        injector: Injector,
        _shoppingCart: ShoppingCartService,
        private _navigationService: NavigationService
    ) {
        super(injector);
        this.shoppingCart = _shoppingCart;
    }

    shoppingCart: ShoppingCartService;

    deleteRegistrant(registrant: RegistrantBasket) {
        this.message.confirm(
            '','',
            isConfirmed => {
                if (isConfirmed) {
                    this.shoppingCart.deleteRegistrant(registrant);
                    this._navigationService.navigateToFirstStep(); //do this always in case we are deleting the current registrant
                }
            }
        );
    }
}
