import { Component, AfterViewInit, ViewChild, ElementRef, Input, Output, EventEmitter, forwardRef, ViewEncapsulation, ChangeDetectorRef, ChangeDetectionStrategy, OnDestroy } from '@angular/core';
import {
    ControlValueAccessor,
    NG_VALUE_ACCESSOR,
    NG_VALIDATORS,
    AbstractControl,
    Validator,
    ValidationErrors
} from '@angular/forms';

import * as intlTelInput from 'intl-tel-input';
import { IntlTelInputUtilsLoaderService } from './intl-tel-input-utils-loader.service';

//An Angular wrapper for https://github.com/jackocnr/intl-tel-input

@Component({
    selector: 'app-phone-input',
    templateUrl: './phone-input.component.html',
    styleUrls: ['./phone-input.component.css'],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PhoneInputComponent),
            multi: true,
        },
        {
            provide: NG_VALIDATORS,
            useExisting: forwardRef(() => PhoneInputComponent),
            multi: true,
        }],
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.Default
})
export class PhoneInputComponent implements ControlValueAccessor, Validator, AfterViewInit, OnDestroy {

    @ViewChild('phoneInput', { static: true }) phoneInput: ElementRef;

    iti: any;

    touched = false;

    isValid = false;
    validationError = 0;
    validationMessage: string = null;

    constructor(
        private utilsLoder: IntlTelInputUtilsLoaderService //include this here to instantiate it
    ) {
    }

    onChange;
    onTouched;

    ngAfterViewInit() {
        let el = this.phoneInput.nativeElement;

        this.iti = intlTelInput(
            el,
            {
                nationalMode: true,
                initialCountry: 'us'
            });

        el.addEventListener('blur', this.Touch);
        el.addEventListener('keyup', this.Changed);
        el.addEventListener('countrychange', this.Changed); //if you need to do something with iti.getSelectedCountryData
    }

    ngOnDestroy() {
        this.iti.destroy();

        let el = this.phoneInput.nativeElement;
        el.removeEventListener('blur', this.Touch);
        el.removeEventListener('keyup', this.Changed);
        el.removeEventListener('countrychange', this.Changed);
    }


    touch() {
        if (this.onTouched) {
            this.onTouched();
        }
        this.touched = true;
    }
    Touch = () => this.touch(); //does this so that removeEventListener works and this binds correctly

    changed() {
        if (this.onChange && this.iti) {
            let number = this.iti.getNumber();
            this.onChange(number);
        }
    }
    Changed = () => this.changed(); //does this so that removeEventListener works and this binds correctly

    //ControlValueAccessor interface methods
    writeValue(value: any): void {
        let number = value || ''; //intlTelInput does not work well with null
        if (this.iti) {
            this.iti.setNumber(number);
        }
    }
    registerOnChange(fn: any): void {
        this.onChange = fn;
    }
    registerOnTouched(fn: any): void {
        this.onTouched = fn;
    }
    setDisabledState(isDisabled: boolean): void {
        this.phoneInput.nativeElement.disabled = isDisabled;
    }


    validate(c: AbstractControl): ValidationErrors {
        if (c.value && this.phoneInput.nativeElement) {
            this.phoneInput.nativeElement.value = c.value; // this is dumb but is required for the next line to work well
            let isValid = this.iti && this.iti.isValidNumber();
            if (isValid) {
                this.validationMessage = null;
                return null;
            } else {
                if (this.iti)
                {
                    let validationError = this.iti.getValidationError();
                    switch (validationError) {
                        //codes from utils.js
                        case 1:
                            this.validationMessage = 'Invalid Country Code';
                            break;
                        case 2:
                            this.validationMessage = 'Too short';
                            break;
                        case 3:
                            this.validationMessage = 'Too long';
                            break;
                        case 4:
                            this.validationMessage = 'Not a Number';
                            break;
                        default: //0 IS_POSSIBLE
                            this.validationMessage = null;
                            return null;
                            break;
                    }
    
                    return {
                        validatePhone: false
                    };
                }
                else
                {
                    return {
                        validatePhone: false
                    };
                }
               
            }
        } else {
            return null;
        }
    }
}
