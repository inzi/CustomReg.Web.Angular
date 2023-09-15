import { Component, OnInit, ViewChild, forwardRef, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { ControlValueAccessor, FormControl, NG_VALUE_ACCESSOR, FormGroup } from '@angular/forms';
import { FormFieldComponent } from '@app/shared/formrenderer/form-field/form-field.component';
import { Subscription } from 'rxjs';
import { RegistrantCreateDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'form-guest',
  templateUrl: './guest.component.html',
  styleUrls: ['./guest.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => GuestComponent),
      multi: true,
    }
  ],
})
export class GuestComponent extends FormFieldComponent implements ControlValueAccessor, OnInit, OnDestroy {

  guest = new FormGroup({
    firstName: new FormControl(''),
    lastName: new FormControl(''),
  });

  get firstName() { return this.guest.get('firstName'); }
  get lastName() { return this.guest.get('lastName'); }

  required = false;

  touched = false;

  sub: Subscription;

  onChange;
  onTouched;

  writeValue(guest: RegistrantCreateDto): void {
    if (guest) {
      this.guest.patchValue(guest, { emitEvent: false });
    } else {
      this.guest.reset({
        firstName: '',
        lastName: ''
      }, { emitEvent: false });
    }
  }
  registerOnChange(fn: any): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }
  setDisabledState?(isDisabled: boolean): void {
    if (isDisabled) {
      this.guest.disable();
    } else {
      this.guest.enable();
    }
  }

  touch() {
    this.touched = true;
    this.onTouched();
  }

  ngOnInit() {
    this.sub = this.guest.valueChanges.subscribe(() => {

      if (this.firstName.value || this.lastName.value) {
        this.required = true;
      } else {
        this.required = false;
      }

      if (this.onChange) {
        if (this.firstName.value && this.lastName.value) {
          this.onChange(RegistrantCreateDto.fromJS({
            firstName: this.firstName.value,
            lastName: this.lastName.value,
            relationshipToParentRegistrant: this.field.name()
          }));
        } else {
          this.onChange(null);
        }
      }
    });
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }

}
