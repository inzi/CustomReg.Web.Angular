import { StepDto } from '@shared/service-proxies/service-proxies';
import { IFormField } from '@app/shared/formrenderer/controls/IFormField';
import { FormArray } from '@angular/forms';

import { map } from 'rxjs/operators';
import * as _ from 'lodash';

export class RenderedStep extends FormArray {

    description: StepDto;  //describes how to render it
    fields: IFormField[];

    constructor(step: StepDto, fields: IFormField[]) {
        super(fields.map(f => f.control), undefined, undefined);
        this.description = step;
        this.fields = fields;
    }

    showAllValidationErrors() {
        this.controls.forEach(control => control.markAsTouched({ onlySelf: false }));
    }
}
