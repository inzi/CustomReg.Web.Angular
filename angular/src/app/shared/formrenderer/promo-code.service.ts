import { Injectable } from '@angular/core';
import { AsyncValidatorFn, AbstractControl } from '@angular/forms';
import { EventServiceProxy, PromoCodeCacheItem } from '@shared/service-proxies/service-proxies';
import { ReplaySubject, timer, of, Observable } from 'rxjs';
import { switchMap, map } from 'rxjs/operators';

//responsible for getting promo codes from the server with an async validator

@Injectable()
export class PromoCodeService {

    private promoCodeUsed = new ReplaySubject<PromoCodeCacheItem>();
    //public stream
    promoCode$ = this.promoCodeUsed.asObservable();

    //This is not ideal, but there's known issues with debouncing async validators
    // Eg: https://github.com/angular/angular/issues/6895
    private debounceThrottle = timer(1000);

    constructor(
        private _eventService: EventServiceProxy
    ) {
    }

    getPromoCode(eventId: number, code: string): Observable<any> {
        return this._eventService.getPromoCode(eventId, code)
        .pipe(map(promoCode => {
            if (!promoCode.code) {
                return { promoCodeInvalid: true };
            } else if (!promoCode.isActive) {
                return { promoCodeInactive: true };
            } else if (promoCode.isActive && !promoCode.isCurrentlyActive) {
                return { promoCodeExpired: true };
            } else if (promoCode.maximumUses && promoCode.uses >= promoCode.maximumUses) {
                return { promoCodeMaximumCapacityReached: true };
            } else {
                this.promoCodeUsed.next(promoCode);
                return null;
            }
        }));
    }

    getPromoCodeAsyncValidator(eventId: number): AsyncValidatorFn {
        return (control: AbstractControl) => {
            return this.debounceThrottle
                .pipe(switchMap(() => {
                    if (control.value) {
                        return this.getPromoCode(eventId, control.value);
                    } else {
                        this.promoCodeUsed.next(null);
                        return of(null);
                    }
                })
                );
        };
    }
}
