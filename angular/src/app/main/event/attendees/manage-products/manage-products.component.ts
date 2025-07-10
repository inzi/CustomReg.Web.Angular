import { Component, Injector, OnChanges, Input, Output, EventEmitter } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { EventServiceProxy, RegistrantServiceProxy, RegistrantDto, ProductSaleListDto, EnumProductType } from '@shared/service-proxies/service-proxies';

import { BsModalService } from 'ngx-bootstrap/modal';
import * as _ from 'lodash';


@Component({
    selector: 'registrant-manage-products',
    templateUrl: './manage-products.component.html',
    styleUrls: ['./manage-products.component.less']
})
export class ManageProductsComponent extends AppComponentBase implements OnChanges {

    @Input() registrant: RegistrantDto;
    @Input() refresh: boolean;
    @Input() hideZeroDollarItems: boolean;
    @Output() salesChanged = new EventEmitter();
    
    hasAnyQuantities = false;
    showTotalsDetails = false;
    showServiceFees = false;
    showzerodollaritems = false;
    constructor(
        injector: Injector,
        private _registrantService: RegistrantServiceProxy) {
        super(injector);
    }

    getRowClass(sale: ProductSaleListDto, ishistory: boolean) {
        var classValue = '';
        if (this.pricingService.ServiceFeeProductTypes.includes(sale.productType)) {
            classValue = 'serviceFeeRow';
            classValue = classValue + ' ' + `cri-sf-type-${sale.productType}`;
        }
        if (this.pricingService.TaxationFeeProductTypes.includes(sale.productType)) {
            let serviceFeeParent = this.registrant.salesLedger.productSales.find(s => s.id==sale.productSaleId && this.pricingService.ServiceFeeProductTypes.includes(s.productType));

            // let serviceFeeParent = this.registrant.salesLedger.productSales.find(s => 
            //     this.pricingService.ServiceFeeProductTypes.includes(sale.productType) 
            //     && s.productSaleId == sale.id
            //     && this.showServiceFees == false);
            if (serviceFeeParent) return 'serviceFeeRow' + ' ' + `cri-sf-type-${sale.productType}`;
        }
        if (ishistory && sale.isDeleted) {
            classValue = 'historyRow ' + classValue;
        }
        if (sale.ignore) {
            classValue = classValue + ' serviceFeeIgnored';
        }
        return classValue;
    }
    isCollected(sale: ProductSaleListDto) {
        return this.pricingService.CollectedFeeProductTypes.includes(sale.productType);
    }
    serviceFeeTooltip(sale: ProductSaleListDto) {
        if (!this.pricingService.FeeProductTypes.includes(sale.productType)) return '';
        if (this.isCollected(sale)) {
            return this.l('FeeCollected');
        }
        return this.l('FeePending');
    }

    ShowProduct(sale: ProductSaleListDto): boolean {
        if (sale.isDeleted) return false;
        if (this.pricingService.ServiceFeeProductTypes.includes(sale.productType) && this.showServiceFees == false) return false;
        // hide taxation fees for service fees
        if (this.pricingService.TaxationFeeProductTypes.includes(sale.productType)){
            let serviceFeeParent = this.registrant.salesLedger.productSales.find(s => s.id==sale.productSaleId && this.pricingService.ServiceFeeProductTypes.includes(s.productType));
            if (serviceFeeParent && this.showServiceFees == false) return false;
        }
        if (this.hideZeroDollarItems && this.pricingService.FeeProductTypes.includes(sale.productType) && sale.totalPrice == 0) return false;
        return true;
    }

    IsServiceFee(sale: ProductSaleListDto): boolean {
        return sale.productType == EnumProductType.ServiceFee;
    }

    sortProductSales() {

        // var _this = this;
        const _bouyancy = [EnumProductType.TaxationFee, EnumProductType.PaidTaxationFee, EnumProductType.ServiceFee, EnumProductType.PaidServiceFee];

        let _packages = this.registrant.salesLedger.productSales.filter(item => item.productType == EnumProductType.Package);
        let _selections = this.registrant.salesLedger.productSales.filter(item => item.productType == EnumProductType.Selection).sort((a, b) => {
            

            let _a = this.event.products.find(p => p.id === a.selection.id);
            let _b = this.event.products.find(p => p.id === b.selection.id);
            return _a.displayOrder - _b.displayOrder;
        });
    
        let sortedList = [..._packages, ..._selections];
    
        let productSalesMap = this.registrant.salesLedger.productSales.reduce((map, item) => {
            if (!map[item.productSaleId]) {
                map[item.productSaleId] = [];
            }
            map[item.productSaleId].push(item);
            return map;
        }, {});
    
        function sortAndFlatten(id) {
            if (!productSalesMap[id]) return [];
            return productSalesMap[id].sort((a, b) => {
                 
                const aIndex = _bouyancy.indexOf(a.productType);
                const bIndex = _bouyancy.indexOf(b.productType);
                return aIndex - bIndex;
            }).reduce((arr, item) => {
                return arr.concat(item, sortAndFlatten(item.id));
            }, []);
        }
    
        sortedList = sortedList.reduce((arr, item) => {
            return arr.concat(item, sortAndFlatten(item.id));
        }, []);
    
        // add any paid fees and their taxes to the end of the list
        const paidFeesAndTaxes = this.registrant.salesLedger.productSales.filter(item => item.productType === EnumProductType.PaidServiceFee || item.productType === EnumProductType.PaidTaxationFee);
        paidFeesAndTaxes.forEach(fee => {
            if (!sortedList.find(item => item.id === fee.id)) {
                sortedList.push(fee);
                const associatedTax = this.registrant.salesLedger.productSales.find(item => item.productSaleId === fee.id);
                if (associatedTax && !sortedList.find(item => item.id === associatedTax.id)) {
                    sortedList.push(associatedTax);
                }
            }
        });
        return sortedList;
      }

    ngOnChanges() {
        console.log('ngOnChanges in products');
        if (this.registrant && this.registrant.salesLedger && this.refresh) {
            console.log('updating products', this.registrant.salesLedger);
            this.hasAnyQuantities = this.registrant.salesLedger.productSales.some(sale => sale.quantity > 1);
            

            this.showTotalsDetails = this.event.settings.enableServiceFee || this.event.settings.enableTaxationFee;


            //sort
            this.sortProductSales();
            this.refresh = false;
        }
    }

    deleteProduct(packageId: string | null, selectionId: string | null, id: string | null) {
        this.message.confirm(
            '',
            isConfirmed => {
                if (isConfirmed) {
                    this._registrantService.deleteProductSale(this.registrant.id, packageId || '', selectionId || '', id || '')
                        .subscribe(() => {
                            
                            _.remove(this.registrant.salesLedger.productSales, sale => (sale.package && sale.package.id === packageId) || (sale.selection && sale.selection.id === selectionId));
                            _.remove(this.registrant.salesLedger.productSales, sale => (sale.productType==EnumProductType.ServiceFee && sale.productSaleId == id)); //remove service fee
                            this.salesChanged.emit(null);
                            this.notify.success(this.l('DeletedSuccessfully'));
                        });
                }
            }
        );
    }

    get serviceFeesTotal() {
        return _.sumBy(this.registrant.salesLedger.productSales.filter(sale => !sale.isDeleted && this.pricingService.ServiceFeeProductTypes.includes(sale.productType)), sale => sale.totalPrice);
    }
    get taxationFeesTotal() {
        return _.sumBy(this.registrant.salesLedger.productSales.filter(sale => !sale.isDeleted && this.pricingService.TaxationFeeProductTypes.includes(sale.productType)), sale => sale.totalPrice);
    }
    get subTotal() {
        return _.sumBy(this.registrant.salesLedger.productSales.filter(sale => !sale.isDeleted ), sale => sale.totalPrice) - this.serviceFeesTotal - this.taxationFeesTotal;
    }    
    saleModified(modifiedSale: ProductSaleListDto) {
        console.log('saleModified', modifiedSale);
        let existingSale = this.registrant.salesLedger.productSales.find(sale => (modifiedSale.package && sale.package && modifiedSale.package.id === sale.package.id) || (modifiedSale.selection && sale.selection && modifiedSale.selection.id === sale.selection.id));
        this.registrant.salesLedger.productSales[this.registrant.salesLedger.productSales.indexOf(existingSale)] = modifiedSale; //replace item in array
        this.registrant.salesLedger.productSalesTotalPrice = _.sumBy(this.registrant.salesLedger.productSales, sale => sale.totalPrice);
        this.registrant.salesLedger.balanceDue = this.registrant.salesLedger.productSalesTotalPrice - this.registrant.salesLedger.totalPaid;
        this.registrant.paymentStatus = this.getPaymentStatus(this.registrant.salesLedger.balanceDue);
        this.salesChanged.emit(null);
    }
}
