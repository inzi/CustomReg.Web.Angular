import { Injectable } from '@angular/core';
import { AsyncValidatorFn, AbstractControl } from '@angular/forms';
import { RegistrantServiceProxy } from '@shared/service-proxies/service-proxies';
import { ShoppingCartService } from './shopping-cart.service';

import { DateTime } from 'luxon';
import { Observable, timer, of } from 'rxjs';
import { switchMap, map } from 'rxjs/operators';
import * as _ from 'lodash';

@Injectable()
export class UniqueEmailService {

    //This is not ideal, but there's known issues with debouncing async validators
    // Eg: https://github.com/angular/angular/issues/6895
    private debounceThrottle = timer(1000);

    constructor(
        private _registrantService: RegistrantServiceProxy,
        private _shoppingCartService: ShoppingCartService
    ) {
    }

    getUniqueEmailAsyncValidator(eventId: number): AsyncValidatorFn {
        return (control: AbstractControl) => {
            return this.debounceThrottle.pipe(switchMap(() => {
                if (control.value) {
                    return this._registrantService.isEmailAddressRegistered(eventId, control.value)
                        .pipe(map(result => {
                            return result ? { emailUniquePerEvent: true } : null;
                        }));
                } else { return of(null); }
            }));
        };
    }

    getRegisteredEmailAsyncValidator(eventId: number): AsyncValidatorFn {
        return (control: AbstractControl) => {
            return this.debounceThrottle.pipe(switchMap(() => {
                if (control.value) {
                    return this._registrantService.isEmailAddressRegistered(eventId, control.value)
                        .pipe(map(result => {
                            return result ? null : { emailNotRegistered: true }
                        }));
                } else { return of(null); }
            }));
        };
    }


    // Validators for MultiReg

    getUniqueEmailPerFormValidator(): AsyncValidatorFn {
        let service = this;
        return (control: AbstractControl) => {
            let otherRegistrantsInCartWithThisEmail = service._shoppingCartService.registrants
                .filter(r => r.id !== service._shoppingCartService.currentRegistrant.id)
                .some(r => r.registrant.emailAddress.localeCompare(control.value) === 0);
            if (otherRegistrantsInCartWithThisEmail) {
                return of({ emailUniquePerForm: true });
            } else {
                return of(null);
            }
        };
    }
}
