import { Injectable } from '@angular/core';
import {
    FormArray,
    Validators,
    ValidatorFn,
    AsyncValidatorFn,
    FormControl,
    AbstractControl
} from '@angular/forms';
import { CustomValidators } from 'ngx-custom-validators';

import { RenderedForm } from './rendered-form';
import { RenderedStep } from '@app/shared/formrenderer/controls/rendered-step';
import { IFormField } from '@app/shared/formrenderer/controls/IFormField';
import { RenderedContent } from '@app/shared/formrenderer/controls/rendered-content';
import { RenderedFormControl } from '@app/shared/formrenderer/controls/rendered-form-control';
import { RenderedFormArray } from '@app/shared/formrenderer/controls/rendered-form-array';
import { RenderedFormGroup } from '@app/shared/formrenderer/controls/rendered-form-group';

import * as _ from 'lodash';

import { EventServiceProxy, FormForRenderDto, FieldDto, ExhibitingCompanyDetailsDto } from '@shared/service-proxies/service-proxies';

import { UniqueEmailService } from './unique-email.service';
import { PromoCodeService } from './promo-code.service';
import { Observable, of } from 'rxjs';
import { ReplaySubject } from 'rxjs';
import { flatMap } from 'rxjs/operators';
import { MemberNumberService } from '@app/shared/formrenderer/member-number.service';

// A service for transforming our form definition to Angular FormGroup, FormArray, and FormControl classes
//
//      FormArrays are preferable over FormGroups because:
//            we are doing a 'dynamic forms' pattern
//            we don't want to rely on "keys" or "names" to be unique
//
// Structure of our form:
//    Steps(FormArray)
//        Fields(FormArray)
//          Recursive Child Fields (FormArray)


@Injectable()
export class FormRendererService {

    private renderedFormSub = new ReplaySubject<RenderedForm>();
    renderedForm$ = this.renderedFormSub.asObservable(); //used as an extensibility hook for other shared-services

    private collectionBindings = {};

    renderFormById(formId: string, exhibitingCompany: ExhibitingCompanyDetailsDto = null, abandomentid: string = ""): Observable<RenderedForm> {
        return this._eventService.getFormForRender(formId, abandomentid, undefined)
            .pipe(flatMap(formForRender => this.renderForm(formForRender, exhibitingCompany, abandomentid)));
    }

    renderForm(formForRender: FormForRenderDto, exhibitingCompany: ExhibitingCompanyDetailsDto = null, abandomentId: string): Observable<RenderedForm> {
        let newForm = new RenderedForm(this.formDefinitionToSteps(formForRender), formForRender, exhibitingCompany);
        this.renderedFormSub.next(newForm);
        return of(newForm);
    }

    constructor(
        private _eventService: EventServiceProxy,
        private _promoCodeService: PromoCodeService,
        private _memberNumberService: MemberNumberService,
        private _uniqueEmailService: UniqueEmailService
    ) {
    }

    //
    // Private Methods
    //

    private formDefinitionToSteps(form: FormForRenderDto): RenderedStep[] {
        let eventId = form.eventId;
        let service = this;

        return form.definition.steps
            .map(step => new RenderedStep(step,
                step.fields.map(field => fieldToControl(field))
            ));

        function fieldToControl(field: FieldDto): IFormField {

            switch (field.type) {
                case 'text-field':
                case 'text-area':
                case 'phone':
                case 'address':
                case 'checkbox':
                case 'file-upload':
                case 'photo':
                case 'seat-selection':
                case 'guest':
                    return new RenderedFormControl(
                        field,
                        getFieldValidators(field),
                        getFieldAsyncValidators(field),
                        service.nameToBinding(field.name)
                    );
                case 'products-dropdown':
                case 'products-radio':
                    return new RenderedFormControl(
                        field,
                        getFieldValidators(field),
                        getFieldAsyncValidators(field),
                        'products'
                    );
                case 'demographics-dropdown':
                case 'demographics-radio':
                    return new RenderedFormControl(
                        field,
                        getFieldValidators(field),
                        getFieldAsyncValidators(field),
                        service.collectionBinding('demographicAnswers')
                    );
                case 'demographics-checkbox':
                    return new RenderedFormArray(field,
                        field.children.map(child => new RenderedFormControl(
                            child,
                            getFieldValidators(child),
                            getFieldAsyncValidators(child),
                            service.collectionBinding('demographicAnswers')
                        )),
                        getFieldValidators(field, true),
                        getFieldAsyncValidators(field)
                    );
                case 'products-checkbox':
                    return new RenderedFormArray(field,
                        field.children.map(child => new RenderedFormControl(
                            child,
                            getFieldValidators(child),
                            getFieldAsyncValidators(child),
                            'products'
                        )),
                        getFieldValidators(field, true),
                        getFieldAsyncValidators(field)
                    );
                case 'hidden-field':
                case 'html-content':
                case 'nameOnBadgePreview': //  <!-- Can be removed after March 2021 -->
                    return new RenderedContent(field);
                default:
                    console.error('No form control created for type: ' + field.type);
                    break;
            }
        }

        function getFieldValidators(field: FieldDto, isMultiSelect = false): ValidatorFn {
            let result = [];
            if (field.validations) {
                for (let validation of field.validations) {
                    if (validation.enabled && !validation.isAsync) {
                        if (isMultiSelect) {
                            if (validation.type === 'required') {
                                result.push(service.validateCheckboxListRequired);
                            }
                        } else {
                            let angularValidator = validation.data ? Validators[validation.type](validation.data) : Validators[validation.type];
                            if (angularValidator) {
                                result.push(angularValidator);
                            } else {
                                let ng2ValidationValidator = validation.data ? CustomValidators[validation.type](validation.data) : CustomValidators[validation.type];
                                if (ng2ValidationValidator) {
                                    result.push(ng2ValidationValidator);
                                }
                            }
                        }
                    }
                }
            }
            return Validators.compose(result);
        }

        ///  IMPORTANT NOTE !!!
        ///
        ///  Each AsyncValidator MUST be backed by a cache on the server endpoint it uses (for performance reasons)
        function getFieldAsyncValidators(field: FieldDto): AsyncValidatorFn {
            let result = [];

            if (field.validations) {
                for (let validation of field.validations) {
                    if (validation.enabled && validation.isAsync) {
                        if (validation.type === 'promoCode') {
                            result.push(service._promoCodeService.getPromoCodeAsyncValidator(eventId));
                        }
                        if (validation.type === 'memberNumber') {
                            result.push(service._memberNumberService.getMemberNumberAsyncValidator(eventId));
                        } else if (validation.type === 'emailUniquePerEvent') {
                            result.push(service._uniqueEmailService.getUniqueEmailAsyncValidator(eventId));
                            result.push(service._uniqueEmailService.getUniqueEmailPerFormValidator());
                        }
                    }
                }
            }

            return Validators.composeAsync(result);
        }
    }

    // One-off validator to validate that one or more checkboxes in a list are selected
    private validateCheckboxListRequired(control: FormArray) {
        return control.value &&
            control.value.length &&
            control.value.some(val => !!val) ?
            null :
            { 'required': true };
    }

    public nameToBinding(fieldName: string): string {
        switch (fieldName) {
            case 'first-name':
                return 'firstName';
            case 'last-name':
                return 'lastName';
            case 'firstNameAlias':
                return 'firstNameAlias';
            case 'lastNameAlias':
                return 'lastNameAlias';
            case 'prefix':
                return 'prefix';
            case 'credentials':
                return 'credentials';
            case 'photo':
                return 'photoId';
            case 'seat-selection':
                return 'seats';
            case 'title':
                return 'title';
            case 'email':
                return 'emailAddress';
            case 'email-cc':
                return 'emailCC';
            case 'phone':
                return 'phoneNumber';
            case 'address':
                return 'address';
            case 'date-of-birth':
                return 'dateOfBirth';
            case 'company-name':
                return 'companyName';
            case 'ada-requirements':
                return 'adaRequirements';
            case 'dietery-restrictions':
                return 'dietaryRestrictions';
            case 'marketing-consent-this-event':
                return 'marketingConsent.thisEvent';
            case 'marketing-consent-future-events':
                return 'marketingConsent.futureEvents';
            case 'marketing-consent-other-events':
                return 'marketingConsent.otherEvents';
            case 'promo-code':
                return 'promoCode';
            case 'member-number':
                return 'memberId';
            case 'phone-other':
                return this.collectionBinding('otherPhoneNumbers');
            case 'phone-mobile':
                return this.collectionBinding('otherPhoneNumbers');
            case 'address-other':
                return this.collectionBinding('otherAddresses');
            case 'file-upload':
                return this.collectionBinding('fileUploads');
            case 'guest':
                return this.collectionBinding('guests');
            default:
                return this.collectionBinding('otherFields');
        }

    }

    //assign an index in the collection array
    private collectionBinding(binding: string): string {
        let bindingCounter = this.collectionBindings[binding] || 0;
        this.collectionBindings[binding] = bindingCounter + 1;
        return binding + '[' + bindingCounter + ']';
    }

}
