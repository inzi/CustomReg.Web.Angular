import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class IntlTelInputUtilsLoaderService {

  //https://github.com/jackocnr/intl-tel-input#utilities-script

  constructor() {
    (<any>window).intlTelInputGlobals.loadUtils('/assets/intl-tel-input/utils.js');
  }
}
