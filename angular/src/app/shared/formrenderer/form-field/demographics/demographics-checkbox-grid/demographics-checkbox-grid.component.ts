import { Component, ChangeDetectionStrategy } from '@angular/core';
import { FormFieldComponent } from '../../form-field.component';

@Component({
    selector: 'demographics-checkbox-grid',
    templateUrl: './demographics-checkbox-grid.component.html',
    styleUrls: ['./demographics-checkbox-grid.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class DemographicsCheckboxGridComponent extends FormFieldComponent {

}
