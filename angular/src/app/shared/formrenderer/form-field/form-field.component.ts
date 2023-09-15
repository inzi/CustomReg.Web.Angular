import { Component, Input, ChangeDetectionStrategy, OnInit, Injector, OnDestroy } from '@angular/core';

import { FormRendererService } from '@app/shared/formrenderer/form-renderer.service';
import { RenderedForm } from '@app/shared/formrenderer/rendered-form';
import { IFormField } from '@app/shared/formrenderer/controls/IFormField';
import { ShoppingCartService } from '../shopping-cart.service';
import { AppComponentBase } from '@shared/common/app-component-base';
import { RegistrantServiceProxy } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import * as _ from 'lodash';

const uuidv4 = require ('uuid/v4');

@Component({
    selector: 'form-field',
    templateUrl: 'form-field.component.html',
    styleUrls: ['form-field.component.less'],
    changeDetection: ChangeDetectionStrategy.Default //phone validator ui requires Default
})
export class FormFieldComponent extends AppComponentBase implements OnInit, OnDestroy {

    @Input() field: IFormField;

    renderedForm: RenderedForm;

    randomId: string;

    quantityAllowed = 0;

    subs = [];

    constructor(
        private injector: Injector,
        protected formRendererService: FormRendererService,
        protected shoppingCart: ShoppingCartService,
        private _registrantService: RegistrantServiceProxy
    ) {
        super(injector);
        formRendererService.renderedForm$.subscribe(form => this.renderedForm = form);
    }

    ngOnInit() {
        this.randomId = uuidv4();

        if(this.field.description.quantityFromSelectionId) {
          this.subs.push(this.shoppingCart.productSales$.subscribe(sales => {
              this.quantityAllowed = _.sumBy(sales.filter(s => s.productId == this.field.description.quantityFromSelectionId), s=> s.quantity);
            })
          );
        }
    }

    ngOnDestroy(): void {
        this.subs.forEach(sub => sub.unsubscribe());
    }

    confirmationSending = false;
    confirmationSent = false;

    alreadyRegisteredLookup() {
        let email = this.shoppingCart.currentRegistrant.boundValues.emailAddress;
        this.message.confirm(
          this.l('SendRegistrantConfirmationEmailWarningMessage', email),
          this.l('Resend Confirmation Email?'),
          isConfirmed => {
            if (isConfirmed) {
              this.confirmationSending = true;
              this._registrantService.sendConfirmationEmailByLookup(this.renderedForm.eventId, email)
                .pipe(finalize(() => this.confirmationSending = false))
                .subscribe((result) => {
                  this.message.success(this.l('RegistrantConfirmationEmailSent'));
                  this.confirmationSent = true;
                });
            }
            else {
              this.tracking.track('welcomePageEmailLookup', 'cancelButtonClicked');
            }
          }
        );
      }

}
