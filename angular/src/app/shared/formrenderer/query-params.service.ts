import { Injectable } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { combineLatest } from 'rxjs';

import { FormRendererService } from './form-renderer.service';
import { RenderedForm } from './rendered-form';
import { ShoppingCartService } from '@app/shared/formrenderer/shopping-cart.service';
import { RegistrantOtherFieldDto } from '@shared/service-proxies/service-proxies';
import { MemberNumberService } from '@app/shared/formrenderer/member-number.service';
import { PromoCodeService } from '@app/shared/formrenderer/promo-code.service';


@Injectable()
export class QueryParamsService {

    constructor(
        private _formRendererService: FormRendererService,
        private _shoppingCartService: ShoppingCartService,
        private _promoCodeService: PromoCodeService,
        private _memberNumberService: MemberNumberService,
        route: ActivatedRoute
    ) {
        combineLatest(
            this._formRendererService.renderedForm$,
            route.queryParams
        )
            .subscribe(value => {
                this.applyQueryParams(value[0], value[1]);
            });
    }

    applyQueryParams(form: RenderedForm, queryParams: { [key: string]: any }): void {
        Object.keys(queryParams).forEach(key => {
            let binding = this._formRendererService.nameToBinding(key);
            let field = form.allFields.find(f => f.binding === binding);
            if (field) {
                field.control.setValue(queryParams[key]);
                field.control.markAsDirty();
            } else {
                //add tracking-code and any other query strings to the payload
                this._shoppingCartService.otherFields.push(new RegistrantOtherFieldDto({
                    key: key,
                    value: queryParams[key].toString(), //important to cast to string for otherField dto
                    type: 'query-string'
                }));
            }

            //special cases not requiring a tool on the form to do these actions
            if (key === 'promo-code') {
                this._promoCodeService.getPromoCode(form.eventId, queryParams[key])
                    .subscribe(() => { }); //make hot
            } else if (key === 'member-number') {
                this._memberNumberService.getMember(form.eventId, queryParams[key])
                    .subscribe(() => { }); //make hot
            }
        });
    }

}
