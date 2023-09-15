import { Injectable } from '@angular/core';
import { combineLatest, Subject } from 'rxjs';

import { FormRendererService } from './form-renderer.service';
import { RenderedForm } from './rendered-form';
import { MemberNumberService } from '@app/shared/formrenderer/member-number.service';

import * as _ from 'lodash';
import { MemberListDto } from '@shared/service-proxies/service-proxies';
import { ShoppingCartService } from './shopping-cart.service';

@Injectable()
export class MemberDataService {

    private membershipSub = new Subject<MemberListDto>();
    member$ = this.membershipSub.asObservable();

    constructor(
        private _formRendererService: FormRendererService,
        private _memberNumberService: MemberNumberService,
        private _shoppingCartService: ShoppingCartService
    ) {
        combineLatest(
            this._formRendererService.renderedForm$,
            this._memberNumberService.memberNumber$
        )
            .subscribe(value => {
                this.applyMemberData(value[0], value[1]);
                this.membershipSub.next(value[1]);
            });
    }


    applyMemberData(form: RenderedForm, member: MemberListDto): void {

        let applyData = (binding: string, value: any) => {
            if (value) {
                let field = form.allFields.find(f => f.binding === binding);
                if (field) {
                    field.control.setValue(value);
                }
            }
        };

        applyData('firstName', member && member.firstName);
        applyData('lastName', member && member.lastName);
        applyData('prefix', member && member.prefix);
        applyData('credentials', member && member.credentials);
        applyData('title', member && member.title);
        applyData('dateOfBirth', member && member.dateOfBirth);
        applyData('emailAddress', member && member.emailAddress);
        applyData('companyName', member && member.companyName);
        applyData('phoneNumber', member && member.phoneNumber);
        applyData('address', member && member.address);
        applyData('adaRequirements', member && member.adaRequirements);
        applyData('dietaryRestrictions', member && member.dietaryRestrictions);
    }

}
