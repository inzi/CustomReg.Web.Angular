import { IFormVisibility } from '@app/shared/formrenderer/controls/IFormVisibility';
import { FieldDto } from '@shared/service-proxies/service-proxies';
import { IFormField } from '@app/shared/formrenderer/controls/IFormField';
import { VisibleFormControl } from '@app/shared/formrenderer/controls/visible-form-control';
import { FormControl } from '@angular/forms';

//A form field with zero inputs
// we are doing this because step validation uses a FormArray and expects everything
//  within the array to be an AbstractControl
export class RenderedContent extends VisibleFormControl {

    description: FieldDto;
    control: FormControl;

    constructor(field: FieldDto) {
        super(field);
        this.control = new FormControl(); //fake, inert control
    }
}
