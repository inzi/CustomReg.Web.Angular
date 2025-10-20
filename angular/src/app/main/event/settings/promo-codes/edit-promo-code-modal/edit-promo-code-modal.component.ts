import { Component, ViewChild, Output, EventEmitter, Injector, Input, OnChanges } from '@angular/core';
import { EventServiceProxy, PromoCodesEditDto, ProductPromoCodeDiscountEditDto, ProductDiscountType, PromoCodesListDto } from '@shared/service-proxies/service-proxies';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { finalize } from 'rxjs/operators';
import { AppComponentBase } from '@shared/common/app-component-base';
import * as _ from 'lodash';
import { DateTime } from 'luxon';
import { v4 as uuidv4 } from 'uuid';

@Component({
  selector: 'app-edit-promo-code-modal',
  templateUrl: './edit-promo-code-modal.component.html',
  styleUrls: ['./edit-promo-code-modal.component.css']
})
export class EditPromoCodeModalComponent extends AppComponentBase {
  
  @Input() promoCodes: PromoCodesListDto[];

  @ViewChild('editModal', { static: true }) modal: ModalDirective;

  @Output() modalSave: EventEmitter<PromoCodesEditDto> = new EventEmitter<PromoCodesEditDto>();

  active = false;
  saving = false;

  touched = false;

  discountTypes = ProductDiscountType;
  
  promoCode: PromoCodesEditDto; //the edit dto

  title: string;
  existingCode = false;

  constructor(
    injector: Injector,
    private _eventService: EventServiceProxy
  ) {
    super(injector);
  }

  show(): void {
    this.promoCode = new PromoCodesEditDto({
      code: '',
      type: '',
      description: '',
      isActive: true,
      activeUntil: undefined,
      maximumUses: undefined,
      packageDiscounts: [],
      selectionDiscounts: [],
      applyBasedOnEmailDomain: false,
      emailDomains: ''
    });

    this.active = true;
    this.modal.show();
  }

  promoCodeChanged(code: string) {
    let matched = this.promoCodes.find(x => x.code.localeCompare(code) == 0);
    
    this.title = matched ? this.l("EditPromoCode") : this.l("AddPromoCode");
    this.existingCode = !!matched;

    this.promoCode.type = matched && matched.type;
    this.promoCode.description = matched && matched.description;
    this.promoCode.isActive = (matched && matched.isActive) || true;
    this.promoCode.activeUntil = matched && matched.activeUntil;
    this.promoCode.maximumUses = matched && matched.maximumUses;
    this.promoCode.packageDiscounts = matched && matched.packageDiscounts || [];
    this.promoCode.selectionDiscounts = matched && matched.selectionDiscounts || [];
    this.promoCode.applyBasedOnEmailDomain = matched && matched.applyBasedOnEmailDomain || false;
    this.promoCode.emailDomains = matched && matched.emailDomains || '';
  }

  onShown(): void {
  }

  addPackage() {
    this.promoCode.packageDiscounts.push(new ProductPromoCodeDiscountEditDto({
      productId: null,
      amount: null,
      type: ProductDiscountType.DollarsOff
    }));
  }

  deletePackage(p: ProductPromoCodeDiscountEditDto) {
    _.pull(this.promoCode.packageDiscounts, p);
  }

  addSelection() {
    this.promoCode.selectionDiscounts.push(new ProductPromoCodeDiscountEditDto({
      productId: null,
      amount: null,
      type: ProductDiscountType.DollarsOff
    }));
  }

  deleteSelection(p: ProductPromoCodeDiscountEditDto) {
    _.pull(this.promoCode.selectionDiscounts, p);
  }

  save(): void {
    this.saving = true;
    //this.promoCode.activeUntil = this.promoCode.activeUntil && moment(this.promoCode.activeUntil);
    this.promoCode.activeUntil =  this.promoCode.activeUntil && this.promoCode.activeUntil,
    this._eventService.putPromoCode(this.event.id, this.promoCode)
      .pipe(finalize(() => this.saving = false))
      .subscribe(() => {
        this.notify.info(this.l('SavedSuccessfully'));
        this.close();
        this.modalSave.emit(this.promoCode);
      });
  }

  close(): void {
    this.active = false;
    this.modal.hide();
  }
}
