import { Component, OnInit, Input, Inject, Injector, ChangeDetectionStrategy } from '@angular/core';
import { UniqueEmailService } from '@app/shared/formrenderer/unique-email.service';
import { FormControl } from '../../../../../node_modules/@angular/forms';
import { AppComponentBase } from '@shared/common/app-component-base';
import { finalize, tap } from 'rxjs/operators';
import { RegistrantServiceProxy } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'form-already-registered',
  templateUrl: './already-registered.component.html',
  styleUrls: ['./already-registered.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AlreadyRegisteredComponent extends AppComponentBase implements OnInit {

  @Input() eventId: number;

  active = false;
  loading = false;
  alreadyRegisteredEmailLookup: FormControl = new FormControl();

  constructor(
    injector: Injector,
    private _uniqueEmailService: UniqueEmailService,
    private _registrantService: RegistrantServiceProxy) {
    super(injector);
  }

  ngOnInit() {
    this.alreadyRegisteredEmailLookup.asyncValidator = this._uniqueEmailService.getRegisteredEmailAsyncValidator(this.eventId);
  }

  alreadyRegisteredLookup() {
    this.tracking.track('welcomePageEmailLookup', 'submitButtonClicked');
    this.message.confirm(
      this.l('SendRegistrantConfirmationEmailWarningMessage', this.alreadyRegisteredEmailLookup.value),
      this.l('ResendConfirmationEmail?'),
      isConfirmed => {
        if (isConfirmed) {
          this.loading = true;
          this._registrantService.sendConfirmationEmailByLookup(this.eventId, this.alreadyRegisteredEmailLookup.value)
            .pipe(
              finalize(() => this.loading = false),
              tap(() => {
                this.tracking.track('welcomePageEmailLookup', 'resendEmailConfirmation');
              })
            )
            .subscribe((result) => {
              this.notify.success(this.l('RegistrantConfirmationEmailSent'));
              this.alreadyRegisteredEmailLookup.reset();
            });
        }
        else {
          this.tracking.track('welcomePageEmailLookup', 'cancelButtonClicked');
        }
      }
    );
  }
}
