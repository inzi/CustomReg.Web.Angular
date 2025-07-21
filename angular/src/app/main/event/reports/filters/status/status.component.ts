import { Component, Injector, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

import { RegistrantServiceProxy, RegistrantStatus } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'report-filter-status',
  templateUrl: './status.component.html',
  styleUrls: ['./status.component.css']
})
export class StatusComponent extends AppComponentBase implements OnChanges {

  @Input() status: RegistrantStatus = null;
  @Output() statusChange = new EventEmitter<RegistrantStatus>();

  name = '';
  class = 'grey-cascade';
  icon: string = null;

  statuses = RegistrantStatus;

  constructor(
    private _registrantService: RegistrantServiceProxy,
    injector: Injector
  ) {
    super(injector);
  }

  ngOnChanges() {
    this.render();
  }

  render() {
    switch (this.status) {
      case RegistrantStatus.Canceled: {
        this.name = this.l('StatusCanceled');
        this.class = 'btn-danger';
        this.icon = 'la la-minus';
        break;
      }
      case RegistrantStatus.Blocked: {
        this.name = this.l('StatusBlocked');
        this.class = 'btn-danger';
        this.icon = 'la la-ban';
        break;
      }
      case RegistrantStatus.Registered: {
        this.name = this.l('StatusRegistered');
        this.class = 'btn-primary';
        this.icon = 'la la-check';
        break;
      }
      case RegistrantStatus.Pending: {
        this.name = this.l('StatusPending');
        this.class = 'btn-info';
        this.icon = 'la la-hourglass-o';
        break;
      }
      case RegistrantStatus.Qualified: {
        this.name = this.l('StatusQualified');
        this.class = 'btn-primary';
        this.icon = 'la la-check';
        break;
      }
      case RegistrantStatus.Unqualified: {
        this.name = this.l('StatusUnqualified');
        this.class = 'btn-warning';
        this.icon = 'la la-close';
        break;
      }
      case RegistrantStatus.InformationRequested: {
        this.name = this.l('StatusInformationRequested');
        this.class = 'btn-info';
        this.icon = 'la la-hourglass-start';
        break;
      }
      case RegistrantStatus.InformationProvided: {
        this.name = this.l('StatusInformationProvided');
        this.class = 'btn-info';
        this.icon = 'la la-hourglass-end';
        break;
      }
      case RegistrantStatus.Verified: {
        this.name = this.l('StatusVerified');
        this.class = 'btn-success';
        this.icon = 'la la-certificate';
        break;
      }
      default: {
        this.name = 'Any Status';
        this.class = 'btn-secondary';
        this.icon = '';
        break;
      }
    }
  }

  updateStatus(status: number) {
    this.status = status;
    this.statusChange.emit(status);
    this.render();
  }

}
