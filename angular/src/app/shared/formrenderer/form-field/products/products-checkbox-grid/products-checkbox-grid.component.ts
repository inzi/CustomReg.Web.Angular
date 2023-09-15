import { Component, ChangeDetectionStrategy } from '@angular/core';
import { FormFieldComponent } from '../../form-field.component';

@Component({
    selector: 'products-checkbox-grid',
    templateUrl: './products-checkbox-grid.component.html',
    styleUrls: ['./products-checkbox-grid.component.css'],
    changeDetection: ChangeDetectionStrategy.Default, //default for children visibility
})
export class ProductsCheckboxGridComponent extends FormFieldComponent {

}
