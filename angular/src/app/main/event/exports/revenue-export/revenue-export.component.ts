import { Component, OnInit, Injector, ViewChild, ElementRef } from '@angular/core';
import { ExportComponentBase } from '../export-component-base.component';
import { ReportsServiceProxy } from '@shared/service-proxies/service-proxies';
import { appModuleAnimation } from '@shared/animations/routerTransition';

import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { fadeInOutAnimation } from '@shared/animations/componentTransition';

@Component({
  selector: 'app-revenue-export',
  templateUrl: './revenue-export.component.html',
  styleUrls: ['./revenue-export.component.css'],
  animations: [appModuleAnimation()]
})
export class RevenueExportComponent extends ExportComponentBase implements OnInit {

  get fileName() { return this.event.name + '_Revenue_Export.xlsx'; }

  enabledColumns: any[] = [
    { binding: 'transactionDate', header: 'Date', dataType: 'Date' },
    { binding: 'confirmationNumber', header: this.l('ConfirmationNumber'), dataType: 'String' },
    { binding: 'name', header: this.l('Name'), dataType: 'String' },
    { binding: 'type', header: 'Type', dataType: 'String' },
    { binding: 'description', header: this.l('Description'), dataType: 'String' },
    { binding: 'cardType', header: 'CardType', dataType: 'String' },
    { binding: 'cardLast4', header: 'Card Last 4', dataType: 'String' },
    { binding: 'cardFirstName', header: 'Card First Name', dataType: 'String' },
    { binding: 'cardLastName', header: 'Card Last Name', dataType: 'String' },
    { binding: 'orderId', header: 'Order ID', dataType: 'String' },
    { binding: 'gatewayTransactionId', header: 'Gateway Transaction Id', dataType: 'String' },
    { binding: 'currencyCode', header: this.l('CurrencyCode'), dataType: 'String' },
    { binding: 'amount', header: this.l('Amount'), dataType: 'Number', format: 'n2' },
  ];

  data;
  dataFiltered;
  loading = true;
  itemsCount: number = null;

  constructor(
    injector: Injector,
    private _reportsService: ReportsServiceProxy
  ) {
    super(injector);
  }

  get isDarkMode(): boolean {
    return this.appSession.theme.baseSettings.layout.darkMode;
}

  ngOnInit() {
    this.loading = true;
    this._reportsService.getRevenueExport(this.event.id)
      .pipe(
        finalize(() => this.loading = false)
      )
      .subscribe((result) => {
        this.data = result.items.map(dto => {
          (<any>dto.transactionDate) = dto.transactionDate ? dto.transactionDate : '';
          return dto;
        });
        this.dataFiltered = this.data;
        this.itemsCount = this.dataFiltered ? this.dataFiltered.length : 0;
      });
  }

}
