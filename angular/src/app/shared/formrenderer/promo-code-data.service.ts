import { Injectable } from '@angular/core';
import { PromoCodeCacheItem, PromoCodeDiscountCacheItem, ProductDiscountType } from '@shared/service-proxies/service-proxies';
import { FormRendererService } from '@app/shared/formrenderer/form-renderer.service';
import { ShoppingCartService } from '@app/shared/formrenderer/shopping-cart.service';
import { RenderedForm } from '@app/shared/formrenderer/rendered-form';
import { PromoCodeService } from '@app/shared/formrenderer/promo-code.service';
import { combineLatest } from 'rxjs';


//responsible for applying promo codes to the form and shopping cart
//  Doing it this way (outside of promo-code service) also allows us to avoid a circular dependency

@Injectable()
export class PromoCodeDataService {

    constructor(
        _promoCodeService: PromoCodeService,
        private _formRendererService: FormRendererService,
        private _shoppingCartService: ShoppingCartService
    ) {
        combineLatest(
            this._formRendererService.renderedForm$,
            _promoCodeService.promoCode$
        )
            .subscribe(value => {
                this.applyPromoCodeToProducts(value[0], value[1]);
                this._shoppingCartService.calculateShoppingCart();
            });
    }

    applyPromoCodeToProducts(form: RenderedForm, promoCode: PromoCodeCacheItem) {
        //clear existing discounts
        form.products.forEach(p => p.discountAmount = 0);

        //apply discounts
        if (promoCode) {
            promoCode.productDiscounts
                .forEach(discount => {
                    let product = form.product(discount.productId);
                    if (product) {
                        let discountAmount = this.discountAmount(discount, product.currentPrice);
                        product.discountAmount = discountAmount;
                    }
                });
        }
    }

    //converted from backend code.
    private discountAmount(discount: PromoCodeDiscountCacheItem, salesPrice: number): number {
        let discountAmount = 0;
        switch (discount.type) {
            case ProductDiscountType.DollarsOff:
                discountAmount = discount.amount || 0;
                break;
            case ProductDiscountType.PercentageOff:
                discountAmount = (salesPrice * (discount.amount || 0) / 100);
                break;
            case ProductDiscountType.FixedCost:
                discountAmount = salesPrice - (discount.amount || 0);
                break;
            default:
                break;
        }
        return Math.min(salesPrice, discountAmount);
    }

}
