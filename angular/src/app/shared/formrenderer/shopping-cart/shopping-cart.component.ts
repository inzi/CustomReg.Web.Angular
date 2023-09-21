import { Component, OnInit, Injector, Input, ChangeDetectionStrategy } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

import { ShoppingCartService } from '../shopping-cart.service';


@Component({
    selector: 'app-shopping-cart',
    templateUrl: './shopping-cart.component.html',
    styleUrls: ['./shopping-cart.component.css'],
    changeDetection: ChangeDetectionStrategy.Default
})
export class ShoppingCartComponent extends AppComponentBase implements OnInit {

    constructor(
        injector: Injector,
         private _shoppingCartService: ShoppingCartService
    ) {
        super(injector);
        this.shoppingCart = _shoppingCartService;
    }

    shoppingCart: ShoppingCartService;

    ngOnInit() {
    }

}
