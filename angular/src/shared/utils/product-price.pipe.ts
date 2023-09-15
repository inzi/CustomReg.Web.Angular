import { Pipe, PipeTransform } from '@angular/core';
import { PriceOrTextPipe } from './price-or-text.pipe';

import { ProductDisplayDto } from '@shared/service-proxies/service-proxies';

@Pipe({
    name: 'productPrice',
    pure: false //needed if currentPrice changes
})
export class ProductPricePipe implements PipeTransform {

    constructor(private _pricePipe: PriceOrTextPipe) { }

    transform(product: { currentPrice: number, zeroPriceDisplayText: string }, currencyCode: string, quantity: number = 1): any {
        return product ?
            this._pricePipe.transform(product.currentPrice * quantity, currencyCode, product.zeroPriceDisplayText)
            : '';
    }

}
