import { Component, OnInit, Injector } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { FormListDto, FormType } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'widget-forms-summary',
  templateUrl: './forms-summary.component.html',
  styleUrls: ['./forms-summary.component.css']
})
export class FormsSummaryComponent extends AppComponentBase {

  forms: FormListDto[] = this.event.forms.filter(f => f.type === FormType.Public);

  constructor(private injector: Injector) {
    super(injector);
   }

}
