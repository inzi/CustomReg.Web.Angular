import { Injectable } from '@angular/core';
import { AsyncValidatorFn, AbstractControl } from '@angular/forms';
import { MembershipServiceProxy, MemberListDto } from '@shared/service-proxies/service-proxies';
import { Subject, timer, of, combineLatest } from 'rxjs';
import { Observable } from 'rxjs';
import { switchMap, map } from 'rxjs/operators';
import { FormRendererService } from '@app/shared/formrenderer/form-renderer.service';
import { RenderedForm } from '@app/shared/formrenderer/rendered-form';


@Injectable()
export class MemberNumberService {

    private memberNumberUsed = new Subject<MemberListDto>();
    //public stream
    memberNumber$ = this.memberNumberUsed.asObservable();

    //This is not ideal, but there's known issues with debouncing async validators
    // Eg: https://github.com/angular/angular/issues/6895
    private debounceThrottle = timer(1000);

    constructor(
        private _membershipService: MembershipServiceProxy
    ) {
    }

    getMember(eventId: number, memberNumber: string): Observable<any> {
        return this._membershipService.getMember(eventId, memberNumber)
            .pipe(map(member => {
                if (!member || !member.memberId) {
                    return { memberNumberInvalid: true };
                } else {
                    this.memberNumberUsed.next(member);
                    return null;
                }
            }));
    }

    getMemberNumberAsyncValidator(eventId: number): AsyncValidatorFn {
        return (control: AbstractControl) => {
            return this.debounceThrottle
                .pipe(switchMap(() => {
                    if (control.value) {
                        return this.getMember(eventId, control.value);
                    } else {
                        this.memberNumberUsed.next(null);
                        return of(null);
                    }
                })
                );
        };
    }

}
