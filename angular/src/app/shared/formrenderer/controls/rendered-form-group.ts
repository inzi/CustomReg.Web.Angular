import { FormGroup, ValidatorFn, AsyncValidatorFn, AbstractControl } from '@angular/forms';
import { FieldDto } from '@shared/service-proxies/service-proxies';
import { IFormField } from '@app/shared/formrenderer/controls/IFormField';
import { VisibleFormControl } from '@app/shared/formrenderer/controls/visible-form-control';
import * as _ from 'lodash';

export class RenderedFormGroup extends VisibleFormControl {

    control: FormGroup;

    value: {}; //base object to bind back into

    constructor(
        field: FieldDto,
        children: {
            [key: string]: VisibleFormControl;
        },
        validator: ValidatorFn | ValidatorFn[],
        asyncValidator: AsyncValidatorFn | AsyncValidatorFn[],
        binding?: string) {
        super(field);
        this.description = field;
        this.value = children;
        this.control = new FormGroup(_.mapValues(children, c => c.control), validator, asyncValidator),
        this.binding = binding;
        if (field.disabled) {
            this.control.disable();
        }
        if (field.hidden) {
            this.hide();
        }
    }
}
