import { Injectable } from '@angular/core';
import { ProductSaleEditDto, RegistrantDto, EventDto, JournalEntryType, EventSettingsDto, ProductDisplayDto, EnumProductType, RegistrantSalesLedgerDto, ProductSaleListDto, JournalEntryListDto } from '@shared/service-proxies/service-proxies';
import { RenderedForm } from '@app/shared/formrenderer/rendered-form';
import * as _ from 'lodash';
import { EventsComponent } from '@app/main/events/events.component';
import { v4 as uuidv4 } from 'uuid';

@Injectable({
  providedIn: 'root'
})
export class PricingService {

  initialize() {
    console.log('PricingService live');
  }

  public TypesRequiringServiceFees: JournalEntryType[] = [JournalEntryType.CreditCardAuthorize, JournalEntryType.CreditCardCapture, JournalEntryType.CreditCardPurchase, JournalEntryType.CreditCardRefund, JournalEntryType.CreditCardVoid];
  public ServiceFeeProductTypes: EnumProductType[] = [EnumProductType.ServiceFee, EnumProductType.PaidServiceFee];
  public TaxationFeeProductTypes: EnumProductType[] = [EnumProductType.TaxationFee, EnumProductType.PaidTaxationFee];
  public CollectedFeeProductTypes: EnumProductType[] = [EnumProductType.PaidServiceFee, EnumProductType.PaidTaxationFee];
  public FeeProductTypes: EnumProductType[] = [...this.TaxationFeeProductTypes, ...this.ServiceFeeProductTypes];


  public getServiceFeesForProductSale = (eventSettings: EventSettingsDto, amountForServiceFee: number, productServiceFee: number, productServiceFeePercentage: number) => {
    // this may need to take into account any partial payments and reduce service fee prices by percentage of balance due & total paid
    var _returnServiceFee = 0;
    var _serviceFee = eventSettings.serviceFee;
    var _serviceFeePercentage = eventSettings.serviceFeePercentage;
    if (productServiceFee > 0)
      _serviceFee = productServiceFee;
    if (productServiceFeePercentage > 0)
      _serviceFeePercentage = productServiceFeePercentage;
    _returnServiceFee = +((_serviceFee) + (amountForServiceFee * (_serviceFeePercentage / 100))).toFixed(2);
    return +(_returnServiceFee).toFixed(2);
  }

  // public getTaxationFeesForProductSale = (eventSettings: EventSettingsDto, amountToTax: number, quantity: number, producttaxationFeePercentage: number) => {
  public getTaxationFeesForProductSale = (eventSettings: EventSettingsDto, item: ProductSaleEditDto, producttaxationFeePercentage: number) => { //amountToTax: number, quantity: number, producttaxationFeePercentage: number) => {
    var _returnTaxationFee = 0;
    var _totalSale = (item.salesPrice - item.discountAmount);
    _returnTaxationFee = +((_totalSale * (producttaxationFeePercentage / 100)) + (_totalSale * (eventSettings.taxationFeePercentage / 100))).toFixed(2);
    console.log('getTaxationFeesForProductSale', _totalSale, _returnTaxationFee, _totalSale, producttaxationFeePercentage, eventSettings.taxationFeePercentage);
    return +(_returnTaxationFee).toFixed(2);
  }

  public calcTaxationFeesForPayment = (type: JournalEntryType, _event: EventDto, _registrant: RegistrantDto, amount: number) => {
    console.log('calcTaxationFeesForPayment');
    var _taxationFee = 0;
    if (!_event.settings.enableTaxationFee) return +(_taxationFee).toFixed(2);
    this.reCalculateSalesLedger(_event, _registrant, _registrant.salesLedger.entriesIncludingGroupEntries);
    _taxationFee = _registrant.salesLedger.taxationFeesDue;
    // balancedue at this point is the total amount due, not the amount due for this payment type
    let BalanceDue = _registrant.salesLedger.balanceDue;
    if (!this.TypesRequiringServiceFees.includes(type)) {
      BalanceDue = this.cashTotalDue(_event, _registrant);
    }

    // if this is not a cc transation, we need to not include any service fee taxes in the taxation fee calculation
    if (!this.TypesRequiringServiceFees.includes(type)) {
      let _pendingServiceFeeTaxes = this.serviceFeeTaxesTotal(_event, _registrant);
      _taxationFee -= _pendingServiceFeeTaxes;
    }
    // Partial payment
    if (amount != BalanceDue && BalanceDue > 0) {
      // not paying full amount
      var _percentageOfBalanceDue = amount / BalanceDue;
      _taxationFee = _taxationFee * _percentageOfBalanceDue;
    }
    // console.log('_allSales', _allSales);
    return +(_taxationFee).toFixed(2);
  }

  public cashTotalDue = (_event: EventDto, _registrant: RegistrantDto) => {

    // everything that's not paid in full
    var _due = _.sumBy(_registrant.salesLedger.productSales.filter(a => !a.isDeleted && a.productType != EnumProductType.TaxationFee), p => p.totalPrice);
    var _paid = _.sumBy(_registrant.salesLedger.entriesIncludingGroupEntries, p => p.amount);
    var _serviceFees = _.sumBy(_registrant.salesLedger.productSales.filter(a => !a.isDeleted && a.productType == EnumProductType.ServiceFee), p => p.totalPrice);
    var _totalDue = _due - _paid;

    let _cashTaxationFeeDue = this.cashTaxationFeesDue(_event, _registrant);
    _totalDue = _totalDue + _cashTaxationFeeDue;
    var _cashAmount = _totalDue - _serviceFees;

    return _cashAmount;

  }

  public cashTaxationFeesDue = (_event: EventDto, _registrant: RegistrantDto) => {

    var _pendingTaxationFees = _registrant.salesLedger.productSales.filter(a => !a.isDeleted && a.productType == EnumProductType.TaxationFee);
    // find any taxes on pending service fees and remove them from the cash amount due
    // _taxes to ignore
    let _pendingTaxationFeesTotal = _.sumBy(_pendingTaxationFees, p => p.totalPrice);
    let _pendingServiceFeeTaxes = this.serviceFeeTaxesTotal(_event, _registrant);
    var cashTaxationFeesDue = _pendingTaxationFeesTotal - _pendingServiceFeeTaxes;

    return cashTaxationFeesDue;
  }

  public serviceFeeTaxesTotal = (_event: EventDto, _registrant: RegistrantDto) => {
    var _pendingTaxationFees = _registrant.salesLedger.productSales.filter(a => !a.isDeleted && a.productType == EnumProductType.TaxationFee);
    let _pendingServiceFeeTaxes = 0;
    _pendingTaxationFees.forEach(taxationFee => {
      const correspondingServiceFee = _registrant.salesLedger.productSales.find(
        productSale => productSale.id === taxationFee.productSaleId && productSale.productType === EnumProductType.ServiceFee
      );

      if (correspondingServiceFee) {
        _pendingServiceFeeTaxes += taxationFee.totalPrice; // replace 'amount' with the actual property name for the sale amount
      }
    });
    var serviceFeeTaxesTotal = _pendingServiceFeeTaxes;
    return serviceFeeTaxesTotal;
  }

  setServiceFeesForPaymentEvent(event: EventDto, registrant: RegistrantDto, payments: JournalEntryListDto[], paymentType: JournalEntryType) {
    console.log('setServiceFeesForPaymentEvent');
    if (event.settings.enableServiceFee == false) return;
    if (!this.TypesRequiringServiceFees.includes(paymentType)) {
      // this is not a cc payment, so there are no service fees so instead of deleting them, we set them to paid and $0.
      // this is to protect against a service fee being calculated twice if the price is adjusted and also to not add service to the non cc payment types
      registrant.salesLedger.productSales.forEach(s => {
        if (s.productType == EnumProductType.ServiceFee) {
          s.productType = EnumProductType.PaidServiceFee;
          s.salesPrice = 0;
          s.totalPrice = 0;
        }
        // if it is zero, we need to zero out the tax for it as well
        let _thisId = s.id;
        let _taxationFee = registrant.salesLedger.productSales.find(p => p.productSaleId == _thisId && p.productType == EnumProductType.TaxationFee);
        if (_taxationFee) {
          _taxationFee.salesPrice = 0;
          _taxationFee.totalPrice = 0;
        }
      });


    }
    else {
      console.log('setServiceFeestoPaidForCCTransaction', payments);
      let totalPaidCC = _.sumBy(payments.filter(a => this.TypesRequiringServiceFees.includes(a.type)), p => p.amount);

      if (totalPaidCC == registrant.salesLedger.balanceDue) {
        registrant.salesLedger.productSales.forEach(s => {
          if (!s.isDeleted && s.productType == EnumProductType.ServiceFee) {
            s.productType = EnumProductType.PaidServiceFee;
          }
        });
      }

      // if they're not paying the full amount, but cover more than what is paid for sales prices without service fees, should we go through every service fee and if it's
      // covered by the amount, set it to paid, and if it doesn't cover the full amount, set it to partially paid?
      if (totalPaidCC <= registrant.salesLedger.balanceDue) {
        var _remainingPaidByCC = totalPaidCC;
        registrant.salesLedger.productSales.forEach(s => {
          if (!s.isDeleted && s.productType == EnumProductType.ServiceFee) {
            if (_remainingPaidByCC >= s.totalPrice) {
              s.productType = EnumProductType.PaidServiceFee;
              _remainingPaidByCC -= s.totalPrice;
            }
          }
        });
      }
    }

  }

  reCalculateSalesLedger(event: EventDto, registrant: RegistrantDto, payments: JournalEntryListDto[]) {
    console.log('reCalculateSalesLedger pricing.service.ts');
    let totalPaid = _.sumBy(payments, p => p.amount);
    // let totalPaidCC = _.sumBy(payments.filter(a => this.TypesRequiringServiceFees.includes(a.type)), p => p.amount);
    // let totalPaidNotCC = _.sumBy(payments.filter(a => !this.TypesRequiringServiceFees.includes(a.type)), p => p.amount);
    registrant.salesLedger.totalPaid = totalPaid;

    // this will give us an array of totals by producttype
    let productSumsByType = registrant.salesLedger.productSales.reduce((amts, { productType, totalPrice, isDeleted }) => {
      if (!isDeleted) {
        amts[productType] = (amts[productType] || 0) + totalPrice;
      }
      return amts;
    }, {});
    // let taxesPaid = productSumsByType[EnumProductType.PaidTaxationFee] ? productSumsByType[EnumProductType.PaidTaxationFee] : 0;
    let taxesDue = productSumsByType[EnumProductType.TaxationFee] ? productSumsByType[EnumProductType.TaxationFee] : 0;
    // var taxationFeesDue = taxesDue; // - taxesPaid;
    // let serviceFeesPaid = productSumsByType[EnumProductType.PaidServiceFee] ? productSumsByType[EnumProductType.PaidServiceFee] : 0;
    let serviceFeesDue = productSumsByType[EnumProductType.ServiceFee] ? productSumsByType[EnumProductType.ServiceFee] : 0;
    // var serviceFeesDueTotal = serviceFeesDue; //- serviceFeesPaid;

    var balanceDue = registrant.salesLedger.productSalesTotalPrice - totalPaid;

    // if a product is being "undeleted", we need to make sure its children are undeleted as well
    if (balanceDue > 0) {
      registrant.salesLedger.productSales.forEach(s => {
        if (!s.isDeleted) {
          var _pIndex = (registrant.salesLedger.productSales.findIndex(p => p.productSaleId == s.id));
          if (_pIndex !== -1) {
            registrant.salesLedger.productSales[_pIndex].isDeleted = false;
          }
        }
      });
    }

    registrant.salesLedger.taxationFeesDue = taxesDue; // - taxesPaid;
    registrant.salesLedger.serviceFeesDue = serviceFeesDue;
    return registrant;
  }

  // checks if any service fees are applied to the product sales
  public anyServiceFeesApplied(settings: EventSettingsDto, productSales: ProductSaleEditDto[]): boolean {
    if (!settings.enableServiceFee) return false;
    var retval = productSales.some(s => s.productType === EnumProductType.ServiceFee);
    return retval;
  }

  // checks if any taxation fees are applied to the product sales
  public anyTaxationFeesApplied(settings: EventSettingsDto, productSales: ProductSaleEditDto[]): boolean {
    if (!settings.enableTaxationFee) return false;

    var retval = productSales.some(s => s.productType === EnumProductType.TaxationFee);
    return retval; // productSales.some(s => s.taxationFees > 0 && !s.ignore);
  }


  public getTaxationFeesApplied(productSales: any[], productId: string = ''): number {
    console.log('getTaxationFeesApplied', productSales);
    var _sales = this.FilteredProductSales(productSales).filter(s => s.productId == productId); // get all sales for this product id
    if (_sales.length < 1) return 0; // ensure we have one
    var _productdSaleIds = _sales.map(sale => sale.id); // get the sale ids for any sale for this product id
    var _taxationFeeSales = this.FilteredProductSales(productSales, [EnumProductType.TaxationFee]);  // get all the taxation fee product sales (by type)
    let totalTaxationAmount = _taxationFeeSales
      .filter(sale => _productdSaleIds.includes(sale.productSaleId)) // Filter based on tempSalesIds
      .reduce((total, sale) => total + sale.salesPrice, 0); // Calculate the sum of prices
    return totalTaxationAmount;
  }

  public getServiceFeesApplied(productSales: any[], productId: string = ''): number {
    console.log('getServiceFeesApplied', productSales);

    var _sales = this.FilteredProductSales(productSales).filter(s => s.productId == productId); // get all sales for this product id
    if (_sales.length < 1) return 0; // ensure we have one
    var _productdSaleIds = _sales.map(sale => sale.id); // get the sale ids for any sale for this product id
    var _serviceFeeSales = this.FilteredProductSales(productSales, [EnumProductType.ServiceFee]);  // get all the service fee product sales (by type)
    let totalServiceFeeAmount = _serviceFeeSales
      .filter(sale => _productdSaleIds.includes(sale.productSaleId)) // Filter based on tempSalesIds
      .reduce((total, sale) => total + sale.salesPrice, 0); // Calculate the sum of prices
    return totalServiceFeeAmount;
  }
  public productTotalPrice(sale: ProductSaleEditDto): number {
    return Math.max(0, (sale.salesPrice - (sale.discountAmount || 0)) * sale.quantity);
  }

  public subTotal(productSales: ProductSaleEditDto[]): number {
    // console.log('subTotal', productSales);
    return _.sumBy(this.FilteredProductSales(productSales), sale => Math.max(0, (sale.salesPrice - sale.discountAmount) * sale.quantity));
  }


  // updates productsales to productsalelist dtos for mapping of productd ids
  public UpdateProductSaleListFromProductSales(ledger: RegistrantSalesLedgerDto, productSales: ProductSaleEditDto[]) {
    Object.assign(ledger.productSales, productSales);
    productSales.forEach(ps => {
      console.log('UpdateProductSaleListFromProductSales', ps);
      var productsalelistdto = ledger.productSales.find(p => p.id == ps.id);
      if (productsalelistdto) {
        productsalelistdto.salesPrice = ps.salesPrice;
        productsalelistdto.name = ps.saleName;
        productsalelistdto.serviceFee = ps.serviceFee;
        productsalelistdto.serviceFeePercentage = ps.serviceFeePercentage;
        productsalelistdto.taxationFeePercentage = ps.taxationFeePercentage;
      }

    })

  }

  // transforms productsales to productsalelist dtos for mapping of productd ids
  // this is need for editing product sales
  public ProductSaleEditDtosFromLedger(ledger: RegistrantSalesLedgerDto) {
    // we create this so when a package is selected we don't need a bunch of if then tests before searching for the product id
    var productSales = new Array<ProductSaleEditDto>();
    let packageSale = ledger.productSales.filter(s => !s.isDeleted).find(sale => !!sale.package);
    if (packageSale) {
      var _packageSale = ProductSaleEditDto.fromJS(packageSale.toJSON()); //copy
      _packageSale.productId = packageSale.package.id;
      _packageSale.saleName = packageSale.name;
      productSales.push(_packageSale);
    }

    // console.log('vv2',productSales);
    let selectionSales = ledger.productSales.filter(s => !s.isDeleted).filter(s => s.productType == EnumProductType.Selection).filter(sale => !!sale.selection);
    selectionSales.forEach(sale => {
      let editDto = ProductSaleEditDto.fromJS(sale.toJSON()); //copy
      editDto.productId = sale.selection.id;
      editDto.saleName = sale.name;
      productSales.push(editDto);
    });

    let serviceFeeSales = ledger.productSales.filter(s => !s.isDeleted).filter(s => s.productType == EnumProductType.ServiceFee);
    serviceFeeSales.forEach(sale => {
      let editDto = ProductSaleEditDto.fromJS(sale.toJSON()); //copy
      editDto.saleName = sale.name;
      productSales.push(editDto);
    });

    return productSales;
  }

  // // // generic tax and service fee calculation for any product sale list
  // // public taxesandfees(productSales: ProductSaleEditDto[]): number {
  // //   var _serviceFeeTotal = _.sumBy(this.FilteredProductSales(productSales, [EnumProductType.ServiceFee]), sale => Math.max(0, (sale.salesPrice - sale.discountAmount) * sale.quantity));
  // //   var _taxationFees = _.sumBy(this.FilteredProductSales(productSales, [EnumProductType.TaxationFee]), sale => Math.max(0, (sale.salesPrice - sale.discountAmount) * sale.quantity));
  // //   return +(_serviceFeeTotal + _taxationFees).toFixed(2);
  // // }
  // // public grandTotal(productSales: ProductSaleEditDto[]): number {
  // //   return this.subTotal(productSales) + this.taxesandfees(productSales);
  // // }

  public serviceFeesTotal(eventSettings: EventSettingsDto, productSales: ProductSaleEditDto[], type: JournalEntryType): number {
    if (!eventSettings.enableServiceFee) return 0;
    if (!this.TypesRequiringServiceFees.includes(type)) return 0;
    return _.sumBy(this.FilteredProductSales(productSales, [EnumProductType.ServiceFee]), sale => Math.max(0, (sale.salesPrice - sale.discountAmount) * sale.quantity));
  }

  public taxationFeesTotal(eventSettings: EventSettingsDto, productSales: ProductSaleEditDto[], type: JournalEntryType): number {
    if (!eventSettings.enableTaxationFee) return 0;
    if (!this.TypesRequiringServiceFees.includes(type)) {
      return _.sumBy(this.FilteredProductSales(productSales, [EnumProductType.TaxationFee], true), sale => Math.max(0, (sale.salesPrice - sale.discountAmount) * sale.quantity));
    }
    return _.sumBy(productSales.filter(p => p.productType == EnumProductType.TaxationFee), sale => Math.max(0, sale.salesPrice));
  }


  // ensures that object properties are not null or undefined to avoid 500 error on model validation
  public sanitizeProductSaleEditDtoForPost(productSales: ProductSaleEditDto[]) {
    _.forEach(productSales, productSale => {
      // Handle id field - if it's an empty string or null/undefined, generate a new GUID for new product sales
      // The backend requires a valid GUID, not null or empty string
      if (!productSale.id || productSale.id === '' || productSale.id === null || productSale.id === undefined) {
        productSale.id = uuidv4();
      }
      if (_.isUndefined(productSale.productSaleId) || _.isNull(productSale.productSaleId)) {
        productSale.productSaleId = ''; // Assuming empty GUID format
      }
      if (_.isUndefined(productSale.productId) || _.isNull(productSale.productId)) {
        productSale.productId = '00000000-0000-0000-0000-000000000000'; // Assuming empty GUID format
      }
    });
    return productSales;
  }

  private SetTaxationFeeProducts(settings: EventSettingsDto, productSales: any[], products: any[]) {

    // console.log('SetTaxationFeeProducts');

    if (!settings.enableTaxationFee) return productSales;
    var _this = this;

    // a tax never has a service fee, but a service fee has a tax
    // when do we create a taxation fee? For any product sale that isn't a taxation and there is no taxation fee the sale id, we add a taxation fee.
    // when do we remove a taxation fee? Any time it's parent product sale is deleted, we remove the taxation fee
    // when do we update? Always.

    function RebuildTaxationFees() {
      var _newTaxationFees = [];
      var _orphanedTaxationFees = [];


      // console.log('call taxation', productSales.length, 'product sales');
      productSales.forEach(item => {
        // console.log('loop taxation');

        // FLAG ORPHANED FEES
        if (_this.TaxationFeeProductTypes.includes(item.productType)) {
          if (!productSales.some(p => p.id == item.productSaleId && !p.isDeleted)) {
            // it's only an orphan if it's not paid for
            if (item.producttype != EnumProductType.PaidTaxationFee) {
              // console.log('tax orphan',item);
              _orphanedTaxationFees.push(item.id);
            }

          }
          return;
        }

        let product = products.find(p => p.id === item.productId);
        // console.log('product', product);

        var _saleName = !item.saleName ? item.name : item.saleName;
        if (_saleName === null || _saleName === undefined) {
          if (!!product) {
            _saleName = product.name;
          }

        };
        // console.log('saleName', _saleName);

        // if it's free, there's no taxation fee
        if (item.salesPrice == 0) {
          return;
        }

        let taxationFeeForSale = productSales.find(p => p.productSaleId == item.id && !p.isDeleted && _this.TaxationFeeProductTypes.includes(p.productType));
        if (taxationFeeForSale) {
          // I think this was skipped every time, so I'm commenting it out to test later
          // // if (!!product && taxationFeeForSale.quantity != item.quantity)
          // // {
          // //   // nothing has changed, so we don't need to update the service fee
          // //   return;
          // // }
          // update it
          taxationFeeForSale.quantity = item.quantity;
          taxationFeeForSale.saleName = _saleName + ' tax';
          if (product) {
            // console.log('rebuild tax sale', product.taxationFeePercentage);
            taxationFeeForSale.salesPrice = _this.getTaxationFeesForProductSale(settings, item, product.taxationFeePercentage);
          } else {
            // console.log('no product so passing zero');
            taxationFeeForSale.salesPrice = _this.getTaxationFeesForProductSale(settings, item, 0);  // no product, so no per product sales tax rate, only event wide tax
            // Question - should taxationFeePercentage be nullable, in case the product shouldn't have a tax? In which case we'd create a $0 taxation item
          }
          // console.log('updated Tax Sale', _saleName + ' tax', taxationFeeForSale.salesPrice);
          return;
        }

        // CREATE TAXATION FEE
        var newSale = new ProductSaleEditDto({
          id: uuidv4(),
          productId: null, //'00000000-0000-0000-0000-000000000000',
          saleName: _saleName + ' tax',
          quantity: item.quantity,
          salesPrice: 0,
          discountAmount: 0, //item.discountAmount,
          productType: EnumProductType.TaxationFee,
          productSaleId: item.id,
          serviceFee: 0,
          serviceFeePercentage: 0,
          taxationFeePercentage: 0,
          hasReceipt: false,
          productTags: ""
        });
        if (product) {
          // console.log('rebuild tax sale 2 ', product.taxationFeePercentage);
          newSale.salesPrice = _this.getTaxationFeesForProductSale(settings, item, product.taxationFeePercentage);
        }
        else {
          // console.log('no product so passing zero 2');

          newSale.salesPrice = _this.getTaxationFeesForProductSale(settings, item, 0);  // no product, so no per sale tax, only event wide tax
          // QUESTION - should taxationFeePercentage be nullable, in case the product shouldn't have a tax? In which case we'd create a $0 taxation item
        }

        // console.log('new Tax Sale created ', _saleName + ' tax', newSale.salesPrice);
        _newTaxationFees.push(newSale);
      }); // end of forEach



      _newTaxationFees.forEach(ns => {
        productSales.push(ns);
      })

      if (_orphanedTaxationFees.length > 0) {
        _orphanedTaxationFees.forEach(orphanId => {
          var indexToRemove = productSales.findIndex(s => s.id === orphanId);
          if (indexToRemove !== -1) {
            productSales.splice(indexToRemove, 1);
          }
        });
      }
    }

    RebuildTaxationFees();
    return productSales;
  }
  private SetServiceFeeProducts(settings: EventSettingsDto, productSales: any[], products: any[]) {

    // console.log('SetServiceFeeProducts');

    if (!settings.enableServiceFee) return productSales;
    // var newServiceFeeProductSaleEditDtos = [];
    var _this = this;

    // a tax never has a service fee, but a service fee has a tax
    // a service fee must alwys have a product sale

    // when do we add a service fee? For any product sale that isn't a service fee, paid service fee, or a tax, we add a service fee.
    // a service fee is for the gross price, so we should the amount of the service fee be based on the product sale plus the taxes, since it's to offset the cost of the credit card processing
    var noServiceFeeProductSalesTypes = [EnumProductType.ServiceFee, EnumProductType.PaidServiceFee, EnumProductType.TaxationFee, EnumProductType.PaidTaxationFee];
    // when do update a service fee? When it's a service fee, and not paid service fee, or a tax, and it's not deleted, and it's not a service fee, paid service fee, or a tax

    function RebuildServiceFees() {
      var _newServiceFees = []; // new service fees
      var _orphanedServiceFees = []; // orphaned service fees

      // get all the product sales but service fees and taxes
      // var _newSales = productSales.filter(s => s.productType != EnumProductType.ServiceFee && s.productId!='');
      // go through them all and recreate or update the service fee
      // console.log('call service fees', productSales.length, 'product sales');

      productSales.forEach(item => {
        // console.log('loop service fees');

        // FLAG ORPHANED FEES
        if (item.productType == EnumProductType.ServiceFee) {
          if (!productSales.some(p => p.id == item.productSaleId && !p.isDeleted)) {
            // FLAG ORPHANED SERVICE FEES
            // console.log('fee orphan',item);

            _orphanedServiceFees.push(item.id);
          }
          return;
        }

        // such as a taxation fee, we don't want to add a service fee to it
        if (noServiceFeeProductSalesTypes.includes(item.productType)) {
          return;
        }

        let product = products.find(p => p.id === item.productId);
        if (!product) {
          // a product is required because without a product, there's no way to determine the service fee
          return;
        }
        // if it's free, there's no service fee
        if (item.salesPrice == 0) {
          return;
        }

        var _saleName = !item.saleName ? item.name : item.saleName;
        if (_saleName === null || _saleName === undefined) {
          _saleName = product.name;
        };

        let newServiceFeeForSale = productSales.find(p => p.productSaleId == item.id && !p.isDeleted && _this.ServiceFeeProductTypes.includes(p.productType));
        if (newServiceFeeForSale) {
          // I think this was skipped every time, so I'm commenting it out to test later
          // // if (!!product && taxationFeeForSale.quantity != item.quantity)
          // // {
          // //   // nothing has changed, so we don't need to update the service fee
          // //   return;
          // // }
          // update it
          newServiceFeeForSale.quantity = item.quantity;
          newServiceFeeForSale.saleName = _saleName + ' fee';
          if (product) {
            newServiceFeeForSale.salesPrice = +(_this.getServiceFeesForProductSale(settings, item.salesPrice, product.serviceFee, product.serviceFeePercentage)).toFixed(2);
          } else {
            newServiceFeeForSale.salesPrice = +(_this.getServiceFeesForProductSale(settings, item.salesPrice, 0, 0)).toFixed(2);  // no product, so no per product fees
            // Question - should taxationFeePercentage be nullable, in case the product shouldn't have a tax? In which case we'd create a $0 taxation item
          }
          // console.log('updated Fee', _saleName + ' fee', newServiceFeeForSale.salesPrice);
          return;
        }
        // if (newServiceFeeForSale) {
        //   // // UPDATE SERVICE FEE
        //   // if (serviceFeeForSale.quantity != item.quantity)
        //   // {
        //   //   // nothing has changed, so we don't need to update the service fee
        //   //   return;
        //   // }
        //   newServiceFeeForSale.quantity = item.quantity;
        //   newServiceFeeForSale.saleName = _saleName + ' fee';


        //   newServiceFeeForSale.salesPrice = +(_this.getServiceFeesForProductSale(settings, item.salesPrice, product.serviceFee, product.serviceFeePercentage)).toFixed(2);
        //   _newServiceFees.push(newServiceFeeForSale);

        //   // calc the tax on the sale to get the service fee amount.

        //   // var _taxDueForSale = _this.getTaxationFeesForProductSale(settings, item.salesPrice, item.quantity, product.taxationFeePercentage);
        //   // serviceFeeForSale.salesPrice = +(_this.getServiceFeesForProductSale(settings, item.salesPrice, product.serviceFee, product.serviceFeePercentage) + _taxDueForSale).toFixed(2);
        //   // console.log('serviceFeeForSale updated ', _saleName + ' fee', serviceFeeForSale.salesPrice);
        //   // _newServiceFees.push(serviceFeeForSale);
        // }

        // CREATE SERVICE FEE
        newServiceFeeForSale = new ProductSaleEditDto({
          id: uuidv4(),
          productId: null, //'00000000-0000-0000-0000-000000000000',
          saleName: _saleName + ' fee',
          quantity: item.quantity,
          salesPrice: 0,
          discountAmount: 0, //item.discountAmount,
          productType: EnumProductType.ServiceFee,
          productSaleId: item.id,
          serviceFee: 0,
          serviceFeePercentage: 0,
          taxationFeePercentage: 0,
          hasReceipt: false,
          productTags: item.productTags,
        });
        var productServiceFee = _this.getServiceFeesForProductSale(settings, (item.salesPrice - item.discountAmount), product.serviceFee, product.serviceFeePercentage);
        newServiceFeeForSale.salesPrice = +(productServiceFee).toFixed(2);
        // console.log('newServiceFeeProductSaleEditDto being created ', _saleName + ' fee', item.salesPrice, newServiceFeeForSale.salesPrice);

        _newServiceFees.push(newServiceFeeForSale);
      });

      _newServiceFees.forEach(ns => {
        productSales.push(ns);
      })

      if (_orphanedServiceFees.length > 0) {
        _orphanedServiceFees.forEach(orphanId => {
          var indexToRemove = productSales.findIndex(s => s.id === orphanId);
          if (indexToRemove !== -1) {
            productSales.splice(indexToRemove, 1);
          }
        });
      }
    }

    RebuildServiceFees();
    return productSales;
  }


  // cascadeDeleteChildren(productSales: any[]) {

  // }

  SetTaxesAndFees(settings: EventSettingsDto, productSales: any[], products: any[]) {
    // console.log('SetTaxesAndFees', productSales);
    var _this = this;

    // this.cascadeDeleteChildren(productSales);


    _this.SetTaxationFeeProducts(settings, productSales, products);
    _this.SetServiceFeeProducts(settings, productSales, products);
    _this.SetTaxationFeeProducts(settings, productSales, products);
    productSales.forEach(p => {
      if (p.totalPrice != this.productTotalPrice(p)) {
        p.totalPrice = this.productTotalPrice(p);
      }
    })
    return productSales;
  }

  displayServiceFee(settings: EventSettingsDto, productSales: any[], products: any[]): number {
    if (settings.enableServiceFee == false) return 0;
    // // // // this should return the total service fees for any non-deleted product sale and it's quanity, and ignore should ignore accumulated service fee quantities above the product sale quantity.
    // // // // we'll call getServiceFeesForProductSale for every non-deleted product sale.
    var _productSales = this.FilteredProductSales(productSales);
    var _serviceFeeTotal = 0;
    _productSales.forEach(sale => {
      _serviceFeeTotal += +(this.getServiceFeesForProductSale(settings, sale.salesPrice, sale.serviceFee, sale.serviceFeePercentage) * sale.quantity).toFixed(2);
    });
    return _serviceFeeTotal;

  }
  displayTaxationFee(settings: EventSettingsDto, productSales: any[], products: any[]) {
    if (settings.enableTaxationFee == false) return 0;
    // this should return the total taxation fees for any non-deleted product sale and it's quanity
    // taxationFees are always refunded, but it should only calculate based on the price of the product sale and the service fees, and should not include any due taxation fees
    var _allServiceFeesTotal = this.displayServiceFee(settings, productSales, products);
    var _productSales = this.FilteredProductSales(productSales);
    var _taxesOnSales = 0;
    _productSales.forEach(sale => {
      console.log('displayTaxationFee', sale.taxationFeePercentage);

      _taxesOnSales += +(this.getTaxationFeesForProductSale(settings, sale, sale.taxationFeePercentage)).toFixed(2);
      // console.log('displayTaxationFee',_taxesOnSales, sale.salesPrice, sale.taxationFeePercentage, sale.quantity, sale);
    });

    // var _taxesOnSales = _.sumBy(this.FilteredProductSales(productSales), s=> +(this.getTaxationFeesForProductSale(settings, s.salesPrice, s.quantity, s.taxationFeePercentage)).toFixed(2));
    // taxes on services fees are at the event level
    var _taxesOnServiceFees = +(_allServiceFeesTotal * (settings.taxationFeePercentage / 100)).toFixed(2);
    var _taxableAmount = _taxesOnSales + _taxesOnServiceFees;
    // getTaxationFeesForProductSale
    return _taxableAmount;
  }


  public FilteredProductSales(productSales: any[], productTypes: EnumProductType[] = [EnumProductType.Package, EnumProductType.Selection], exclude: boolean = false): ProductSaleEditDto[] {
    if (!productSales) return undefined;
    var _safeProductSales = productSales.filter(p => !!p);
    if (!exclude) return _safeProductSales.filter(s => productTypes.includes(s.productType)).filter(s => !s.isDeleted);
    return _safeProductSales.filter(s => !productTypes.includes(s.productType)).filter(s => !s.isDeleted);
  }
}
