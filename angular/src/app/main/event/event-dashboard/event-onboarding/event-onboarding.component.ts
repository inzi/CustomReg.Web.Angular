import { Component, Injector } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { FormType } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'widget-event-onboarding',
  templateUrl: './event-onboarding.component.html',
  styleUrls: ['./event-onboarding.component.css']
})
export class EventOnboardingComponent extends AppComponentBase {

  products = !(this.event.packages.length === 2 && this.event.packages.some(p => p.name === 'Full Conference')) ||
    !(this.event.selections.length === 2 && this.event.selections.some(p => p.name === 'Keynote'));
  demographics = this.event.demographicItems.length > 0;
  payment = this.event.settings.paymentGateway_Name !== 'test';
  activeForms = this.event.forms.some(f => f.type === FormType.Public && f.active);

  constructor(injector: Injector) {
    super(injector);
  }

}
