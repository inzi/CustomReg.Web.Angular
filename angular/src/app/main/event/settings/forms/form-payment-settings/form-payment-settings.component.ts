import { Component, OnInit, Input, OnChanges, Injector } from '@angular/core';
import { PutFormPaymentSettingsInputDto, FormListDto, EventServiceProxy, FormPaymentSettings } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { finalize } from 'rxjs/operators';
import { EventEmitter } from 'events';

@Component({
  selector: 'form-payment-settings',
  templateUrl: './form-payment-settings.component.html',
  styleUrls: ['./form-payment-settings.component.css']
})
export class FormPaymentSettingsComponent extends AppComponentBase implements OnChanges {

  @Input() form: FormListDto;

  editEnabled = false;

  updateDto: PutFormPaymentSettingsInputDto;

  saving = false;

  constructor(
    injector: Injector,
    private _eventService: EventServiceProxy
  ) {
    super(injector);
  }

  ngOnChanges() {
    this.updateDto = new PutFormPaymentSettingsInputDto({
      eventId: this.event.id,
      formId: this.form.id,
      acceptCC: this.form.paymentSettings && this.form.paymentSettings.acceptCC,
      acceptPO: this.form.paymentSettings && this.form.paymentSettings.acceptPO,
    });
  }

  save() {
      this.saving = true;
      this._eventService.putFormPaymentSettings(this.updateDto)
          .pipe(finalize(() => this.saving = false))
          .subscribe(() => {
              this.editEnabled = false;
              this.form.paymentSettings = new FormPaymentSettings(this.updateDto);
              this.notify.success(this.l('SavedSuccessfully'));
          });
  }

}
