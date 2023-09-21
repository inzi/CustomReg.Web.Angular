import { Pipe, PipeTransform } from '@angular/core';
import { CurrencyPipe } from '@angular/common';

@Pipe({
    name: 'priceOrText'
})
export class PriceOrTextPipe implements PipeTransform {

    constructor(private _currencyPipe: CurrencyPipe) { }

    transform(value: number, currencyCode: string, ifZero: string): any {
        return value > 0 ?
            this._currencyPipe.transform(value, currencyCode) :
            ifZero;
    }

}
