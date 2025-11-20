import { Component, Injector, OnChanges, Input, Output, EventEmitter } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { EventServiceProxy, RegistrantServiceProxy, RegistrantDto, ProductSaleListDto } from '@shared/service-proxies/service-proxies';

import { BsModalService } from 'ngx-bootstrap/modal';
import * as _ from 'lodash';


@Component({
    selector: 'registrant-manage-products',
    templateUrl: './manage-products.component.html',
    styleUrls: ['./manage-products.component.less']
})
export class ManageProductsComponent extends AppComponentBase implements OnChanges {

    @Input() registrant: RegistrantDto;

    @Output() salesChanged = new EventEmitter();

    hasAnyQuantities = false;
    public showHistory: any;

    constructor(
        injector: Injector,
        private _registrantService: RegistrantServiceProxy    ) {
        super(injector);
    }

    ngOnChanges() {
        if (this.registrant && this.registrant.salesLedger) {

            this.hasAnyQuantities = this.registrant.salesLedger.productSales.some(sale => sale.quantity > 1);

            //sort
            this.registrant.salesLedger.productSales.sort((a, b) => {
                if (a.package) {
                    return -1; //put package at top
                } else if (b.package) {
                    return 1;
                } else if (a.selection && b.selection) {
                    return a.selection.displayOrder ?
                    a.selection.displayOrder - b.selection.displayOrder :
                    a.selection.name.localeCompare(b.selection.name);
                } else { return 0; }
            });

        }
    }

    deleteProduct(packageId: string | null, selectionId: string | null) {
        this.message.confirm(
            '','',
            isConfirmed => {
                if (isConfirmed) {
                    this._registrantService.deleteProductSale(this.registrant.id, packageId || '', selectionId || '', undefined)
                        .subscribe(() => {
                            _.remove(this.registrant.salesLedger.productSales, sale => (sale.package && sale.package.id === packageId) || (sale.selection && sale.selection.id === selectionId));
                            this.salesChanged.emit(null);
                            this.notify.success(this.l('DeletedSuccessfully'));
                        });
                }
            }
        );
    }

    saleModified(modifiedSale: ProductSaleListDto) {
        let existingSale = this.registrant.salesLedger.productSales.find(sale => (modifiedSale.package && sale.package && modifiedSale.package.id === sale.package.id) || (modifiedSale.selection && sale.selection && modifiedSale.selection.id === sale.selection.id));
        this.registrant.salesLedger.productSales[this.registrant.salesLedger.productSales.indexOf(existingSale)] = modifiedSale; //replace item in array
        this.registrant.salesLedger.productSalesTotalPrice = _.sumBy(this.registrant.salesLedger.productSales, sale => sale.totalPrice);
        this.registrant.salesLedger.balanceDue = this.registrant.salesLedger.productSalesTotalPrice - this.registrant.salesLedger.totalPaid;
        this.registrant.paymentStatus = this.getPaymentStatus(this.registrant.salesLedger.balanceDue);
        this.salesChanged.emit(null);
    }
}
