import { FormArray, ValidatorFn, AsyncValidatorFn } from '@angular/forms';
import { FieldDto } from '@shared/service-proxies/service-proxies';
import { VisibleFormControl } from '@app/shared/formrenderer/controls/visible-form-control';

export class RenderedFormArray extends VisibleFormControl {

    control: FormArray;

    children: VisibleFormControl[];

    constructor(field: FieldDto,
        children: VisibleFormControl[],
        validator: ValidatorFn | ValidatorFn[],
        asyncValidator: AsyncValidatorFn | AsyncValidatorFn[],
        binding?: string) {
        super(field);
        this.children = children;
        this.control = new FormArray(children.map(c => c.control), validator, asyncValidator);
        this.description = field;
        this.binding = binding;
        if (field.disabled) {
            this.control.disable();
        }
        if (field.hidden) {
            this.hide();
        }
    }
}
