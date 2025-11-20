import { Component, OnChanges, forwardRef, OnInit, OnDestroy, Input, ChangeDetectionStrategy } from '@angular/core';
import { FormFieldComponent } from '../../../form-field.component';
import { NG_VALUE_ACCESSOR, ControlValueAccessor, FormGroup, FormControl, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { DemographicItemAnswerInRegistrantDto, DemographicItemAnswer } from '@shared/service-proxies/service-proxies';

@Component({
    selector: 'demographic-checkbox',
    templateUrl: './demographic-checkbox.component.html',
    styleUrls: ['./demographic-checkbox.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => DemographicCheckboxComponent),
            multi: true,
        }
    ]
})
export class DemographicCheckboxComponent extends FormFieldComponent implements ControlValueAccessor, OnInit, OnChanges, OnDestroy {

    @Input() prompt: string;

    formGroup = new FormGroup({
        selected: new FormControl(false),
        otherAnswer: new FormControl('', [Validators.required, Validators.pattern(/\S/)]),
    });

    get selected() { return this.formGroup.get('selected'); }
    get otherAnswer() { return this.formGroup.get('otherAnswer'); }

    get showOtherTextbox() { return this.selected.value && this.field.description.isOther; }

    get isOtherInvalid() { 
        return this.showOtherTextbox && this.otherAnswer.invalid;
    }

    sub: Subscription;

    onChange;
    onTouched;

    writeValue(demographicAnswer: DemographicItemAnswerInRegistrantDto): void {
        if (demographicAnswer && demographicAnswer.demographicItemAnswer && demographicAnswer.demographicItemAnswer.value) {
            this.selected.setValue(true, { emitEvent: false });
            if (demographicAnswer.demographicItemAnswer.isOther) {
                this.otherAnswer.setValue(demographicAnswer.demographicItemAnswer.value, { emitEvent: false });
            }
        } else {
            this.selected.setValue(false, { emitEvent: false });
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
            const isValid = this.showOtherTextbox ? 
                this.otherAnswer.valid : 
                true;

            if (isValid && this.selected.value) {
                this.onChange(new DemographicItemAnswerInRegistrantDto({
                    demographicItemId: this.field.description.demographicItemId,
                    demographicItemAnswer: new DemographicItemAnswer({
                        prompt: this.prompt,
                        value: this.showOtherTextbox ? this.otherAnswer.value : this.field.name(),
                        isOther: this.field.description.isOther || false,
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
