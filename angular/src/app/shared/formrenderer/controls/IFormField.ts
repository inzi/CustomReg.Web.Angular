import { FieldDto } from '@shared/service-proxies/service-proxies';
import { AbstractControl } from '@angular/forms';
import { IFormVisibility } from '@app/shared/formrenderer/controls/IFormVisibility';

export interface IFormField extends IFormVisibility {
    description: FieldDto; //describes how to render it
    binding?: string; //how to bind it back to an object
    control?: AbstractControl;

    children?: IFormField[];

    id?: string; //used for radios, etc when we need a unique name or id
    name(): string; //calculate name based on description
}
