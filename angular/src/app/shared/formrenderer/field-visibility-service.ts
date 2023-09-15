import { Injectable } from '@angular/core';

import { FormRendererService } from './form-renderer.service';
import { RenderedForm } from './rendered-form';
import { IFormVisibility } from '@app/shared/formrenderer/controls/IFormVisibility';
import { ItemVisibilityRule, VisibilityActionType } from '@shared/service-proxies/service-proxies';

import * as _ from 'lodash';
import { filter } from 'rxjs/operators';

import { ShoppingCartService } from '@app/shared/formrenderer/shopping-cart.service';
import { MemberDataService } from '@app/shared/formrenderer/member-data-service';
import { Subscription } from 'rxjs';

@Injectable()
export class FieldVisibilityService {

    subs: Subscription[] = [];

    constructor(
        private _formRendererService: FormRendererService,
        private _shoppingCartService: ShoppingCartService,
        private _memberDataService: MemberDataService
    ) {
        this._formRendererService.renderedForm$
            .subscribe(form => {
                this.applyVisibilityRules(form);
            });
    }


    applyVisibilityRules(form: RenderedForm) {
        let service = this;

        this.subs.forEach(sub => sub.unsubscribe());
        this.subs = [];

        form.allFields.filter(f => f.description.visibilityRules.length)
            .forEach(field => applyRules(field.description.visibilityRules, field));

        function applyRules(rules: ItemVisibilityRule[], field: IFormVisibility) {
            let ruleCategoryCounter = 0;
            let action = rules && rules[0].action; //they should all share the same action

            let packageRules = rules.filter(r => r.packageId);
            let packageRuleActive = false;
            if (packageRules.length) {
                service.subs.push(
                    service._shoppingCartService.productSales$
                        .pipe(
                            filter(sales => !packageRuleActive),
                            filter(sales => sales.some(sale =>
                                packageRules.some(rule => sale.productId === rule.packageId)))
                        )
                        .subscribe(() => {
                            packageRuleActive = true;
                            triggerRuleCategory();
                        })
                );
                service.subs.push(
                    service._shoppingCartService.productSales$
                        .pipe(
                            filter(sales => packageRuleActive),
                            filter(sales => !sales.some(sale =>
                                packageRules.some(rule => sale.productId === rule.packageId)))
                        )
                        .subscribe(() => {
                            packageRuleActive = false;
                            revertRuleCategory();
                        })
                );
            }

            let selectionRules = rules.filter(r => r.selectionId);
            let selectionRuleActive = false;
            if (selectionRules.length) {
                service.subs.push(
                    service._shoppingCartService.productSales$
                        .pipe(
                            filter(sales => !selectionRuleActive),
                            filter(sales => sales.some(sale =>
                                selectionRules.some(rule => sale.productId === rule.selectionId)))
                        )
                        .subscribe(() => {
                            selectionRuleActive = true;
                            triggerRuleCategory();
                        })
                );
                service.subs.push(
                    service._shoppingCartService.productSales$
                        .pipe(
                            filter(sales => selectionRuleActive),
                            filter(sales => !sales.some(sale =>
                                selectionRules.some(rule => sale.productId === rule.selectionId)))
                        )
                        .subscribe(() => {
                            selectionRuleActive = false;
                            revertRuleCategory();
                        })
                );
            }

            let demographicRules = rules.filter(rule => rule.demographicItemId && rule.demographicItemOptionValue);
            let demographicRuleActive = false;
            if (demographicRules.length) {
                service.subs.push(
                    service._shoppingCartService.registrantValuesChanged$
                        .pipe(
                            filter(registrant => !demographicRuleActive),
                            filter(registrant => registrant.demographicAnswers && demographicRules.some(rule =>
                                registrant.demographicAnswers.some(answer =>
                                    answer &&
                                    answer.demographicItemAnswer &&
                                    answer.demographicItemId === rule.demographicItemId &&
                                    answer.demographicItemAnswer.value === rule.demographicItemOptionValue
                                )
                            ))
                        )
                        .subscribe(registrant => {
                            demographicRuleActive = true;
                            triggerRuleCategory();
                        })
                );
                service.subs.push(
                    service._shoppingCartService.registrantValuesChanged$
                        .pipe(
                            filter(registrant => demographicRuleActive),
                            filter(registrant => !registrant.demographicAnswers || !demographicRules.some(rule =>
                                registrant.demographicAnswers.some(answer =>
                                    answer &&
                                    answer.demographicItemAnswer &&
                                    answer.demographicItemId === rule.demographicItemId &&
                                    answer.demographicItemAnswer.value === rule.demographicItemOptionValue
                                )
                            ))
                        )
                        .subscribe(registrant => {
                            demographicRuleActive = false;
                            revertRuleCategory();
                        })
                );
            }

            let countryRules = rules.filter(rule => rule.country);
            let countryRuleActive = false;
            if (countryRules.length) {
                service.subs.push(
                    service._shoppingCartService.registrantValuesChanged$
                        .pipe(
                            filter(registrant => !countryRuleActive),
                            filter(registrant => countryRules.some(rule => registrant.address && registrant.address.country === rule.country)),
                        )
                        .subscribe(registrant => {
                            countryRuleActive = true;
                            triggerRuleCategory();
                        })
                );
                service.subs.push(
                    service._shoppingCartService.registrantValuesChanged$
                        .pipe(
                            filter(registrant => countryRuleActive),
                            filter(registrant => !countryRules.some(rule => registrant.address && registrant.address.country === rule.country)),
                        )
                        .subscribe(registrant => {
                            countryRuleActive = false;
                            revertRuleCategory();
                        })
                );
            }


            let membershipTypeRules = rules.filter(rule => rule.membershipType);
            let membershipTypeRuleActive = false;
            if (membershipTypeRules.length) {
                service.subs.push(
                    service._memberDataService.member$
                        .pipe(
                            filter(member => !membershipTypeRuleActive),
                            filter(member => member && membershipTypeRules.some(rule => rule.membershipType.trim().toLowerCase() === member.type.trim().toLowerCase()))
                        ).subscribe(member => {
                            membershipTypeRuleActive = true;
                            triggerRuleCategory();
                        })
                );
                service.subs.push(
                    service._memberDataService.member$
                        .pipe(
                            filter(member => membershipTypeRuleActive),
                            filter(member => !member || !membershipTypeRules.some(rule => rule.membershipType.trim().toLowerCase() === member.type.trim().toLowerCase()))
                        ).subscribe(member => {
                            membershipTypeRuleActive = true;
                            revertRuleCategory();
                        })
                );
            }

            let promoCodeRules = rules.filter(rule => rule.promoCode);
            let promoCodeRuleActive = false;
            if (promoCodeRules.length) {
                service.subs.push(
                    service._shoppingCartService.registrantValuesChanged$
                        .pipe(
                            filter(registrant => !promoCodeRuleActive),
                            filter(registrant => registrant.promoCode && promoCodeRules.some(rule => rule.promoCode.trim().toLowerCase() === registrant.promoCode.trim().toLowerCase())),
                        )
                        .subscribe(registrant => {
                            promoCodeRuleActive = true;
                            triggerRuleCategory();
                        })
                );
                service.subs.push(
                    service._shoppingCartService.registrantValuesChanged$
                        .pipe(
                            filter(registrant => promoCodeRuleActive),
                            filter(registrant => !registrant.promoCode || !promoCodeRules.some(rule => rule.promoCode.trim().toLowerCase() === registrant.promoCode.trim().toLowerCase())),
                        )
                        .subscribe(registrant => {
                            promoCodeRuleActive = false;
                            revertRuleCategory();
                        })
                );
            }

            function triggerRuleCategory() {
                ruleCategoryCounter++;
                if (ruleCategoryCounter > 0) {
                    doAction();
                }
            }

            function revertRuleCategory() {
                ruleCategoryCounter--;
                if (ruleCategoryCounter <= 0) {
                    revertAction();
                }
            }

            function doAction() {
                switch (action) {
                    case VisibilityActionType.Hide:
                        field.hide();
                        break;
                    case VisibilityActionType.Show:
                        field.show();
                        break;
                    case VisibilityActionType.Enable:
                        field.enable();
                        break;
                    case VisibilityActionType.Disable:
                        field.disable();
                        break;
                }
            }

            function revertAction() {
                switch (action) {
                    case VisibilityActionType.Hide:
                        field.show();
                        break;
                    case VisibilityActionType.Show:
                        field.hide();
                        break;
                    case VisibilityActionType.Enable:
                        field.disable();
                        break;
                    case VisibilityActionType.Disable:
                        field.enable();
                        break;
                }
            }

        }
    }

}
