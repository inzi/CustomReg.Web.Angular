import { Component, OnInit, Injector, Input, forwardRef, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { AddressDto } from '@shared/service-proxies/service-proxies';
import { fadeInOutAnimation } from '@shared/animations/componentTransition';

import {
    ControlValueAccessor,
    NG_VALUE_ACCESSOR,
    AbstractControl,
    ValidationErrors,
    FormGroup,
    FormControl,
    Validators
} from '@angular/forms';

import { countries, Country } from 'typed-countries';
import { Subscription } from 'rxjs';

//country list overrides
countries.find(c => c.iso === 'TW').name = 'Taiwan';
countries.find((c) => c.iso === 'AU').states = [
    {
        iso: 'ACT',
        name: 'Australian Capital Territory',
    },
    {
        iso: 'NSW',
        name: 'New South Wales',
    },
    {
        iso: 'NT',
        name: 'Northern Territory',
    },
    {
        iso: 'QLD',
        name: 'Queensland',
    },
    {
        iso: 'SA',
        name: 'South Australia',
    },
    {
        iso: 'TAS',
        name: 'Tasmania',
    },
    {
        iso: 'VIC',
        name: 'Victoria',
    },
    {
        iso: 'WA',
        name: 'Western Australia',
    },
];

//prepend USA, Canada, and Australia
countries.unshift(countries.find(c => c.iso === 'AU'));
countries.unshift(countries.find(c => c.iso === 'CA'));
countries.unshift(countries.find(c => c.iso === 'US')); 




@Component({
    selector: 'app-address-input',
    templateUrl: './address-input.component.html',
    styleUrls: ['./address-input.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    animations: [fadeInOutAnimation()],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => AddressInputComponent),
            multi: true,
        }
    ]
})
export class AddressInputComponent extends AppComponentBase implements ControlValueAccessor, OnInit {

    @Input() title: string = null;
    @Input() placeholder: string = null;
    @Input() horizontalLayout = false;
    @Input() allowIncompleteAddress = false; //emits values for incomplete addresses
    
    countries: Country[] = countries;
    selectedCountry: Country = undefined;

    subs: Subscription[] = [];

    @Output() countryChange = new EventEmitter<Country>();

    //modeled after AddressDto
    addressFormGroup = new FormGroup({
        line1: new FormControl(null, Validators.required),
        line2: new FormControl(null),
        city: new FormControl(null, Validators.required),
        administrativeDivision: new FormControl(null, this.validateAdministrativeDivision.bind(this)),
        postalCode: new FormControl(null, this.validatePostalCode.bind(this)),
        country: new FormControl('United States', Validators.required)
    });

    get line1() { return this.addressFormGroup.get('line1'); }
    get line2() { return this.addressFormGroup.get('line2'); }
    get city() { return this.addressFormGroup.get('city'); }
    get administrativeDivision() { return this.addressFormGroup.get('administrativeDivision'); }
    get postalCode() { return this.addressFormGroup.get('postalCode'); }
    get country() { return this.addressFormGroup.get('country'); }

    onChange;
    onTouched;
    touched = false;
    injector: any;

    canIgnorePostalCodeValidation = false;
    ignorePostalCodeValidation = false;

    postalCodeIsValidOverride() {
        this.ignorePostalCodeValidation = true;
        this.postalCode.updateValueAndValidity();
    }

    writeValue(obj: AddressDto): void {
        let markTouched = false;
        if (obj!=null)
        {
            if (obj.country===null){
                obj.country = 'United States';
                //markTouched = true; // uncomment this to make trigger all the validation on the address component
            }    
        }
        this.addressFormGroup.patchValue(obj || {}, { emitEvent: false });
        this.syncSelectedCountry(this.addressFormGroup.get('country').value);
        this.touched = markTouched;
    }
    registerOnChange(fn: any): void {
        this.onChange = fn;
    }
    registerOnTouched(fn: any): void {
        this.onTouched = fn;
    }
    setDisabledState(isDisabled: boolean): void {
        isDisabled ? this.addressFormGroup.disable() : this.addressFormGroup.enable();
    }

    constructor(
        injector: Injector
    ) {
        super(injector);
    }

    ngOnInit() {

        this.subs.forEach(sub => sub.unsubscribe());
        this.subs = [];

        this.subs.push(
            this.addressFormGroup.valueChanges.subscribe(value => {
                if (this.onChange) {
                    let valid = this.allowIncompleteAddress || this.addressFormGroup.valid;
                    if (value && valid) {
                        this.onChange(AddressDto.fromJS(value));
                    } else {
                        this.onChange(null);
                    }
                }
            })
        );

        this.syncSelectedCountry(this.addressFormGroup.get('country').value);
        this.subs.push(
            this.addressFormGroup.get('country').valueChanges.subscribe(c => {
                this.syncSelectedCountry(c);
                this.countryChange.emit();
            })
        );
    }

    touch() {
        this.touched = true;
        if (this.onTouched) {
            this.onTouched();
        }
    }

    syncSelectedCountry(countryName: string) {
        this.selectedCountry = this.countries.find(x => x && x.name && x.name.localeCompare(countryName) === 0);
        
        //postal code logic
        if (!(this.selectedCountry && this.selectedCountry.hasPostalCodes)) {
            this.postalCode.setValue(null);
        }

        this.canIgnorePostalCodeValidation = this.selectedCountry &&
            !['United States', 'Canada'].some(c => c === this.selectedCountry.name);
        if(!this.canIgnorePostalCodeValidation) {
            this.ignorePostalCodeValidation = false;
        }

        this.postalCode.updateValueAndValidity();

        //state / province logic        
        //if switching to a dropdown of known states and we don't have a valid one typed in the textbox
        if (this.selectedCountry && !
            this.selectedCountry.states.some(s => s.name === this.administrativeDivision.value)) {
            this.administrativeDivision.setValue(null);
            this.administrativeDivision.updateValueAndValidity();
        }
    }


    get showPostalCode() {
        return !this.selectedCountry || this.selectedCountry.hasPostalCodes;
    }
    get postalCodeRequired() {
        return this.selectedCountry && this.selectedCountry.hasPostalCodes;
    }

    validateAdministrativeDivision(c: AbstractControl): ValidationErrors {
        if (!this.selectedCountry) {  //insure we have a country selected
            return {
                required: true
            };
        }

        if (this.selectedCountry.states && this.selectedCountry.states.length && !c.value) {
            return {
                required: true
            };
        } else {
            return null; //not required if we don't have a list of known states
        }
    }

    validatePostalCode(c: AbstractControl): ValidationErrors {
        if (this.postalCodeRequired && !c.value) {
            return {
                required: true
            };
        }

        if (!this.selectedCountry) {  //insure we have a country selected
            return {
                required: true
            };
        }

        let regexString = this.selectedCountry.zipRegex.toString();
        if (this.selectedCountry.hasPostalCodes && regexString) {
            let regex = new RegExp(regexString);
            let found = c.value && c.value.match(regex);
            let postalCodeValid = found && found.length;

            if (postalCodeValid || this.ignorePostalCodeValidation) {
                return null;
            } else {
                return {
                    postalCodeInvalid: true
                };
            }
        } else {
            return null;
        }

    }

}
