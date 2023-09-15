import { Component, Input, Injector, OnInit } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { RegistrantServiceProxy, AttendeePortalRegistrantProductsDto, SelectionPermissions, AttendeePortalUpdateRegistrantProductsDto, SelectionsAddDto, SelectionsRemoveDto, PaymentInformationDto, PaymentStatus, SelectionGroupPermissions, SelectionsSwapDto } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import * as _ from 'lodash';

@Component({
  selector: 'attendee-edit-products',
  templateUrl: './edit-products.component.html',
  styleUrls: ['./edit-products.component.css']
})
export class EditProductsComponent extends AppComponentBase implements OnInit {

  @Input() id: string;
  @Input() name: string;

  loading = false;
  registrant: AttendeePortalRegistrantProductsDto;

  cart: AttendeePortalUpdateRegistrantProductsDto;

  paymentStatuses: PaymentStatus;

  constructor(
    injector: Injector,
    private _registrantAppService: RegistrantServiceProxy
  ) {
    super(injector);
  }

  cartHasChanges() {
    return this.cart && (this.cart.selectionsToAdd.length || this.cart.selectionsToRemove.length || this.cart.selectionsToSwap.length);
  }

  ngOnInit() {
    if (this.id) {
      this.getProducts();
    }
  }

  getProducts() {
    this.loading = true;
    this._registrantAppService.getAttendeePortalProducts(this.id)
      .pipe(finalize(() => this.loading = false))
      .subscribe((result) => {
        this.registrant = result;
        this.cart = new AttendeePortalUpdateRegistrantProductsDto({
          selectionsToAdd: [],
          selectionsToRemove: [],
          selectionsToSwap: [],
          paymentInformation: undefined
        });
      });
  }

  add(sale: SelectionPermissions) {
    sale.quantity++;
    sale.totalPrice += sale.currentPrice;
    this.registrant.productSalesTotalPrice += sale.currentPrice;
    this.registrant.balanceDue += sale.currentPrice;

    let existingSale = this.cart.selectionsToAdd.find(s => s.selectionId === sale.selectionId);
    if (existingSale) {
      existingSale.quantity++;
    } else {
      this.cart.selectionsToAdd.push(new SelectionsAddDto({
        selectionId: sale.selectionId,
        saleName: sale.label,
        quantity: 1
      }));
    }
  }

  change(group: SelectionGroupPermissions, sale: SelectionPermissions) {
    //update catalog
    let existingGroupSale = group.selections.find(s => s.quantity > 0);
    existingGroupSale.quantity--;
    sale.quantity++;
    existingGroupSale.totalPrice = undefined;
    sale.totalPrice = 0;

    //update cart dto

    let originalSale = group.selections.find(s => s.canDecreaseQuantity == true);
    
    _.remove(this.cart.selectionsToSwap, s => originalSale.selectionId == s.sourceSelectionId);

    if(originalSale.selectionId != sale.selectionId) {
      this.cart.selectionsToSwap.push(new SelectionsSwapDto({
        sourceSelectionId: originalSale.selectionId,
        targetSelectionId: sale.selectionId
      }));
    }

  }

  remove(sale: SelectionPermissions) {
    sale.quantity--;
    sale.totalPrice -= sale.currentPrice;
    if (!sale.totalPrice) {
      sale.totalPrice = undefined;
    }
    this.registrant.productSalesTotalPrice -= sale.currentPrice;
    this.registrant.balanceDue -= sale.currentPrice;

    let existingSale = this.cart.selectionsToRemove.find(s => s.selectionId === sale.selectionId);
    if (existingSale) {
      existingSale.quantity++;
    } else {
      this.cart.selectionsToRemove.push(new SelectionsRemoveDto({
        selectionId: sale.selectionId,
        quantity: 1
      }));
    }
  }

  removeFromCart(sale: SelectionsRemoveDto) {
    if (sale.quantity > 1) {
      sale.quantity--;
    } else {
      _.pull(this.cart.selectionsToAdd, sale);
    }

    let firstSelectionRow = _.flatMap(this.registrant.products.selectionGroups, g => g.selections)
      .find(s => s.selectionId === sale.selectionId);

    firstSelectionRow.quantity--;
    firstSelectionRow.totalPrice -= firstSelectionRow.currentPrice;
    this.registrant.productSalesTotalPrice -= firstSelectionRow.currentPrice;
    this.registrant.balanceDue -= firstSelectionRow.currentPrice;
  }

  save() {
    this.loading = true;
    this._registrantAppService.updateAttendeePortalProducts(this.id, this.cart)
      .pipe(finalize(() => this.loading = false))
      .subscribe(() => {
        this.message.success(this.l('SavedSuccessfully'));
        this.getProducts();
      });
  }

  creditCardPaymentSubmit(token: string) {
    this.loading = true;
    this.cart.paymentInformation = new PaymentInformationDto({
      paymentMethod: 0,
      payment_method_token: token,
      paymentAmount: this.registrant.balanceDue,
      purchaseOrderNumber: undefined
    });
    this._registrantAppService.updateAttendeePortalProducts(this.id, this.cart)
      .pipe(finalize(() => this.loading = false))
      .subscribe(() => {
        this.message.success(this.l('PayedSuccessfully'));
        this.getProducts();
      });
  }

}
