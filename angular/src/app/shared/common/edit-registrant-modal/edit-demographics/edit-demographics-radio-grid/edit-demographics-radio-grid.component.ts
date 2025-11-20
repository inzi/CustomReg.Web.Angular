import { Component, OnChanges, forwardRef, OnInit, OnDestroy, Input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormControl, Validators, FormGroup } from '@angular/forms';
import { DemographicItemAnswerInRegistrantDto, DemographicItemAnswer, DemographicItemListDto } from '@shared/service-proxies/service-proxies';

import * as _ from 'lodash';
import { Subscription } from 'rxjs';

@Component({
    selector: 'edit-demographics-radio-grid',
    templateUrl: './edit-demographics-radio-grid.component.html',
    styleUrls: ['./edit-demographics-radio-grid.component.css'],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => EditDemographicsRadioGridComponent),
            multi: true,
        }
    ],
})
export class EditDemographicsRadioGridComponent implements ControlValueAccessor, OnInit, OnChanges, OnDestroy {

    @Input() demographicItem: DemographicItemListDto;

    formGroup = new FormGroup({
        demographicAnswer: new FormControl(),
        otherAnswer: new FormControl('', Validators.required),
    });

    get demographicAnswer() { return this.formGroup.get('demographicAnswer'); }
    get otherAnswer() { return this.formGroup.get('otherAnswer'); }

    get selectedChild() { return this.demographicAnswer.value && this.demographicItem.options.find(c => c.value === this.demographicAnswer.value); }
    get showOtherTextbox() { return this.selectedChild && this.selectedChild.isOther; }


    sub: Subscription;

    onChange;
    onTouched;

    writeValue(demographicAnswer: DemographicItemAnswerInRegistrantDto): void {
        if (demographicAnswer && demographicAnswer.demographicItemAnswer) {
            if (demographicAnswer.demographicItemAnswer.isOther) {
                let otherAnswerChild = this.demographicItem.options.find(x => x.isOther);
                this.demographicAnswer.setValue(otherAnswerChild.value, { emitEvent: false });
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
                    demographicItemId: this.demographicItem.id,
                    demographicItemAnswer: new DemographicItemAnswer({
                        prompt: this.demographicItem.prompt,
                        value: this.showOtherTextbox ? this.otherAnswer.value : this.demographicAnswer.value,
                        isOther: this.selectedChild.isOther || false,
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
