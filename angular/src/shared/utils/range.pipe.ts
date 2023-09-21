import {Pipe, PipeTransform} from '@angular/core';

// usage: (1 | range : 10) will create the array of values from 1(min value) to 10(max value)
// <span *ngFor="let value of (1 | range : 10)">{{value}} | </span>

@Pipe({name: 'range'})
export class RangePipe implements PipeTransform {
    transform(minValue:number, maxValue:number):number[] {
        let range = [];
        for (let index = minValue; index <= maxValue; index++) {
            range.push(index);
        }
        return range;
    }
}
