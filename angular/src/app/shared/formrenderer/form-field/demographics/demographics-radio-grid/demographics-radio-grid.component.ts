import { Component, OnChanges, forwardRef, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormControl, Validators, FormGroup } from '@angular/forms';
import { FormFieldComponent } from '../../form-field.component';
import { DemographicItemAnswerInRegistrantDto, DemographicItemAnswer } from '@shared/service-proxies/service-proxies';

import * as _ from 'lodash';
import { Subscription } from 'rxjs';

@Component({
    selector: 'demographics-radio-grid',
    templateUrl: './demographics-radio-grid.component.html',
    styleUrls: ['./demographics-radio-grid.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DemographicsRadioGridComponent),
            multi: true,
        }
    ],
})
export class DemographicsRadioGridComponent extends FormFieldComponent implements ControlValueAccessor, OnInit, OnChanges, OnDestroy {

    formGroup = new FormGroup({
        demographicAnswer: new FormControl(),
        otherAnswer: new FormControl('', Validators.required),
    });

    get demographicAnswer() { return this.formGroup.get('demographicAnswer'); }
    get otherAnswer() { return this.formGroup.get('otherAnswer'); }

    get selectedChild() { return this.demographicAnswer.value && this.field.children.find(c => c.name() === this.demographicAnswer.value); }
    get showOtherTextbox() { return this.selectedChild && this.selectedChild.description.isOther; }


    sub: Subscription;

    onChange;
    onTouched;

    writeValue(demographicAnswer: DemographicItemAnswerInRegistrantDto): void {
        if (demographicAnswer && demographicAnswer.demographicItemAnswer) {
            if (demographicAnswer.demographicItemAnswer.isOther) {
                let otherAnswerChild = this.field.children.find(x => x.description.isOther);
                this.demographicAnswer.setValue(otherAnswerChild.name(), { emitEvent: false });
                this.otherAnswer.setValue(demographicAnswer.demographicItemAnswer.value, { emitEvent: false });
            } else {
                this.demographicAnswer.setValue(demographicAnswer.demographicItemAnswer.value, { emitEvent: false });
            }
        } else {
            this.demographicAnswer.setValue(null, { emitEvent: false });
        }
    }
    registerOnChange(fn: any): void {
        this.onChange = fn;
    }
    registerOnTouched(fn: any): void {
        this.onTouched = fn;
    }
    setDisabledState(isDisabled: boolean): void {
        isDisabled ? this.formGroup.disable() : this.formGroup.enable();
    }

    ngOnInit() {
        this.sub = this.formGroup.valueChanges.subscribe(value => {
            let valid = this.showOtherTextbox ? this.formGroup.valid : this.demographicAnswer.valid;
            if (valid) {
                this.onChange(new DemographicItemAnswerInRegistrantDto({
                    demographicItemId: this.field.description.demographicItemId,
                    demographicItemAnswer: new DemographicItemAnswer({
                        prompt: this.field.name(),
                        value: this.showOtherTextbox ? this.otherAnswer.value : this.demographicAnswer.value,
                        isOther: this.selectedChild.description.isOther || false,
                        metadata: undefined
                    })
                }));
            } else {
                this.onChange(null);
            }
        });
    }

    ngOnChanges() {
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
    }

}
