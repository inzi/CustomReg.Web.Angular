import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormFieldComponent } from '../form-field.component';


@Component({
  selector: 'html-content',
  templateUrl: './html-content.component.html',
  styleUrls: ['./html-content.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HtmlContentComponent extends FormFieldComponent {

}
