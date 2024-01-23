import { Component, ViewChild, Output, EventEmitter, Injector, Input, OnChanges, OnInit } from '@angular/core';
import { EventServiceProxy, PricingPeriodsListDto } from '@shared/service-proxies/service-proxies';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { finalize } from 'rxjs/operators';
import { AppComponentBase } from '@shared/common/app-component-base';
import * as _ from 'lodash';
import { DateTime } from 'luxon';
import { v4 as uuidv4 } from 'uuid';

@Component({
  selector: 'app-pricing-periods-modal',
  templateUrl: './pricing-periods-modal.component.html',
  styleUrls: ['./pricing-periods-modal.component.css']
})
export class PricingPeriodsModalComponent extends AppComponentBase {

  @ViewChild('editModal', { static: true }) modal: ModalDirective;

  @Output() modalSave: EventEmitter<PricingPeriodsListDto[]> = new EventEmitter<PricingPeriodsListDto[]>();

  active = false;
  saving = false;

  touched = false;

  pricingPeriods: PricingPeriodsListDto[];

  defaultPricingPeriods: PricingPeriodsListDto[] = [
    // new PricingPeriodsListDto({ id: uuidv4(), description: 'Early Bird', endTime: moment().startOf('day').add(3, 'months'), endTimeFixedToEventMilestone: false }),
    new PricingPeriodsListDto({ id: uuidv4(), description: 'Early Bird', endTime: DateTime.now().startOf('day').plus({months: 3}) , endTimeFixedToEventMilestone: false }),
    new PricingPeriodsListDto({ id: uuidv4(), description: 'Regular', endTime: undefined, endTimeFixedToEventMilestone: true })
  ];

  constructor(
    injector: Injector,
    private _eventService: EventServiceProxy
  ) {
    super(injector);
  }

  show(): void {
    this.pricingPeriods = _.clone(this.event.pricingPeriods);
    this.sort();
    this.active = true;
    this.modal.show();
  }

  onShown(): void {
  }

  add() {
    if (this.pricingPeriods.length < 2) {
      this.pricingPeriods = _.cloneDeep(this.defaultPricingPeriods);
    } else {
      this.pricingPeriods.push(new PricingPeriodsListDto({ id: uuidv4(), description: 'New Pricing Period', endTime: undefined, endTimeFixedToEventMilestone: false }));
      this.sort();
    }
    this.touched = true;
  }

  delete(pricingPeriod) {
    if (this.pricingPeriods.length <= 2) {
      this.pricingPeriods = [];
    } else {
      _.pull(this.pricingPeriods, pricingPeriod);
      this.sort();
    }
    this.touched = true;
  }

  sort() {
    this.pricingPeriods.sort((a, b) => {
      if (a.endTimeFixedToEventMilestone) { return 1; }
      if (b.endTimeFixedToEventMilestone) { return -1; }

      if (!a.endTime && !b.endTime) { return 0; }
      if (!a.endTime) { return -1; }
      if (!b.endTime) { return 1; }

      // return moment(a.endTime).diff(moment(b.endTime));
      return a.endTime.diff(b.endTime).toMillis();
    });
  }

  save(): void {
    this.saving = true;
    this._eventService.putPricingPeriods(this.event.id, this.pricingPeriods)
      .pipe(finalize(() => this.saving = false))
      .subscribe(() => {
        this.notify.info(this.l('SavedSuccessfully'));
        this.close();
        this.modalSave.emit(this.pricingPeriods);
        this.eventDataService.refresh();
      });
  }

  close(): void {
    this.active = false;
    this.modal.hide();
  }
}
