import { Component, forwardRef, Input } from '@angular/core';
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';
import * as moment from 'moment-timezone';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';

// A date / time picker that works with our clock provider in the tenant's chosen timezone
// Does some funny boxing and unboxing now until we can upgrade ngx-bootstrap component with isUtc flag
@Component({
  selector: 'datetime-picker',
  templateUrl: './datetime-picker.component.html',
  styleUrls: ['./datetime-picker.component.css'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DatetimePickerComponent),
      multi: true,
    }
  ]
})
export class DatetimePickerComponent implements ControlValueAccessor {

  @Input() minDate: moment.Moment;
  @Input() maxDate: moment.Moment;
  @Input() placeholder = '';

  config: BsDatepickerConfig; //docs: https://valor-software.com/ngx-bootstrap/#/datepicker

  constructor(config: BsDatepickerConfig) {
    this.config = Object.assign(config,
      {
        dateInputFormat: 'MM/DD/YYYY h:mm A'
      });
  }

  onChange;
  onTouched;
  touched = false;
  injector: any;

  isDisabled = false;

  value: Date = undefined;

  clientTimeDisplayed = '';

  writeValue(value: moment.Moment): void {
    if (value) {
      let dateInClientTimezone = value.toDate();
      this.value = dateInClientTimezone;
    }
    else {
      this.value = undefined;
    }
    this.setClientTimeDisplayed(value);
    this.touched = false;
  }
  registerOnChange(fn: any): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.isDisabled = isDisabled;
  }

  valueChanged(value: Date) {
    if (this.onChange) {
      let output = moment(value);
      this.onChange(output);
      this.setClientTimeDisplayed(output);
    }
  }

  touch() {
    if (this.onTouched) {
      this.onTouched();
    }
  }

  setClientTimeDisplayed(value: moment.Moment) {
    this.clientTimeDisplayed = value && value.tz(abp.timing.timeZoneInfo.iana.timeZoneId).format('h:mm a z');
  }

}
