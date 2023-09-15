import {Pipe, PipeTransform} from '@angular/core';

// usage: (1 | range : 10) will create the array of values from 1(min value) to 10(max value)
// <span *ngFor="let value of (1 | range : 10)">{{value}} | </span>

@Pipe({name: 'splitByCase'})
export class SplitByCasePipe implements PipeTransform {
    transform(val: string): string {
        return val ? val.replace(/([a-z])([A-Z])/g, "$1 $2") : '';
    }
}
