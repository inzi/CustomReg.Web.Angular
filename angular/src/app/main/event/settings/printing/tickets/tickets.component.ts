import { Component, Injector } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

import * as _ from 'lodash';

@Component({
  selector: 'printing-tickets',
  templateUrl: './tickets.component.html',
  styleUrls: ['./tickets.component.css']
})
export class TicketsComponent extends AppComponentBase {

  activeTab = 0;

  constructor(
      injector: Injector,
  ) {
      super(injector);
  }

}
