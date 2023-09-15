import { FormControl, ValidatorFn, AsyncValidatorFn } from '@angular/forms';
import { FieldDto } from '@shared/service-proxies/service-proxies';
import { VisibleFormControl } from '@app/shared/formrenderer/controls/visible-form-control';
import { RenderedContent } from '@app/shared/formrenderer/controls/rendered-content';

export class RenderedFormControl extends VisibleFormControl {

    control: FormControl;

    children?: VisibleFormControl[];

    id: string; //used for radios, etc when we need a unique name or id

    constructor(
        field: FieldDto,
        validator: ValidatorFn,
        asyncValidator: AsyncValidatorFn,
        binding: string,
        updateOnBlur: boolean = false) {
        super(field);
        this.control = new FormControl({
            value: field.value,
            disabled: field.disabled
        }, {
            validators: validator,
            asyncValidators: asyncValidator,
            updateOn: updateOnBlur ? 'blur' : 'change'
        });
        this.binding = binding;
        if (field.hidden) {
            this.hide();
        }
        this.children = field.children.map(c => new RenderedContent(c));
        this.id = this.getRandomInt(1, Number.MAX_SAFE_INTEGER).toString();
    }

    getRandomInt(min, max) {
        min = Math.ceil(min);
        max = Math.floor(max);
        return Math.floor(Math.random() * (max - min)) + min; //The maximum is exclusive and the minimum is inclusive
    }
}
