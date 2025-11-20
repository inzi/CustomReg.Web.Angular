import { Component, OnChanges, forwardRef, OnInit, OnDestroy, Input } from '@angular/core';
import { NG_VALUE_ACCESSOR, ControlValueAccessor, FormGroup, FormControl, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { DemographicItemAnswerInRegistrantDto, DemographicItemAnswer, DemographicItemOptionListDto, DemographicItemListDto } from '@shared/service-proxies/service-proxies';

@Component({
    selector: 'edit-demographic-checkbox',
    templateUrl: './edit-demographic-checkbox.component.html',
    styleUrls: ['./edit-demographic-checkbox.component.css'],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => EditDemographicCheckboxComponent),
            multi: true,
        }
    ]
})
export class EditDemographicCheckboxComponent implements ControlValueAccessor, OnInit, OnChanges, OnDestroy {

    @Input() demographicItem: DemographicItemListDto;
    @Input() demographicItemOption: DemographicItemOptionListDto;

    formGroup = new FormGroup({
        selected: new FormControl(false),
        otherAnswer: new FormControl('', Validators.required),
    });

    get selected() { return this.formGroup.get('selected'); }
    get otherAnswer() { return this.formGroup.get('otherAnswer'); }

    get showOtherTextbox() { return this.selected.value && this.demographicItemOption.isOther; }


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
            let valid = this.showOtherTextbox ? this.formGroup.valid : true;
            if (valid && this.selected) {
                this.onChange(new DemographicItemAnswerInRegistrantDto({
                    demographicItemId: this.demographicItem.id,
                    demographicItemAnswer: new DemographicItemAnswer({
                        prompt: this.demographicItemOption.value,
                        value: this.showOtherTextbox ? this.otherAnswer.value : this.demographicItemOption.value,
                        isOther: this.demographicItemOption.isOther || false,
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
