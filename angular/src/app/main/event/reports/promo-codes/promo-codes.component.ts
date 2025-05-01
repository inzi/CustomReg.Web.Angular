import { Component, OnInit, Injector } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ReportsServiceProxy, JournalEntryType, PromoCodesReportDto } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import * as _ from 'lodash';
import { DateTime,Interval } from 'luxon';

@Component({
  selector: 'app-promo-codes',
  templateUrl: './promo-codes.component.html',
  styleUrls: ['./promo-codes.component.css']
})
export class PromoCodesComponent extends AppComponentBase implements OnInit {

  constructor(
    injector: Injector,
    private reportsService: ReportsServiceProxy,
  ) {
    super(injector);
  }

  data: PromoCodesReportDto[];
  dataFiltered: {
    code: string,
    type: string,
    description: string,
    quantity: number,
    sales: number
  }[];


  loading = false;
  exporting = false;

  //columns

  promoCodeCols = [
    { field: 'code', header: this.l('PromoCode') },
    { field: 'type', header: this.l('Type') },
    { field: 'description', header: this.l('Description') },
    { field: 'quantity', header: this.l('Quantity') },
    { field: 'sales', header: this.l('TotalSales') }
  ];
  promoCodeExportFileName = this.event.name + '-PromoCodesReport-' + DateTime.now().toFormat('M-D-Y');


  // Filters

  selectedDateRange: Date[] = undefined;

  ngOnInit() {
    this.loading = true;
    this.reportsService.getPromoCodesReport(this.event.id)
      .pipe(finalize(() => this.loading = false))
      .subscribe(result => {
        this.data = result;
        this.resetFilters();
      });
  }

  resetFilters() {
    this.selectedDateRange = undefined;
    this.applyFilters();
  }

  applyFilters() {
    let filtered = this.data;

    if (this.selectedDateRange) {
      filtered = filtered.filter(x =>
        Interval.fromDateTimes(this.selectedDateRange[0],this.selectedDateRange[1]).contains(x.creationTime)
          // x.creationTime.isBetween(
          //   moment.utc(this.selectedDateRange[0].toDateString()).startOf('day'), //strip timezone info from date. daterangepicker is in local time which gives different data for different users
          //   moment.utc(this.selectedDateRange[1].toDateString()).endOf('day'))
      );
    }

    let grouping = _.groupBy(filtered, x => x.promoCodeCode);
    this.dataFiltered = Object.keys(grouping).map(key => ({
      code: key,
      type: grouping[key][0].promoCodeType,
      description: grouping[key][0].promoCodeDescription,
      quantity: grouping[key].length,
      sales: _.sumBy(grouping[key], g => g.salesLedgerProductSalesTotalPrice)
    }));
  }

  // Export the data as a CSV file
  export() {
    this.exporting = true;
    // Add BOM for UTF-8 encoding
    let csvContent = '\uFEFF';
    // Add headers
    const headers = this.promoCodeCols.map(col => col.header);
    csvContent += headers.join(',') + '\n';
    // Add data rows with formatted currency
    this.dataFiltered.forEach(row => {
      const formatter = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: this.event.settings.currencyCode,
        minimumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
        maximumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
        currencyDisplay: 'symbol',
      });
      const formattedSales = formatter.format(row.sales);
      
      const rowData = [
        `"${row.code}"`,
        `"${row.type}"`,
        `"${row.description}"`,
        `"${row.quantity}"`,
        `"${formattedSales}"`
      ];
      
      csvContent += rowData.join(',') + '\n';
    });
    // Create and download the file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', this.promoCodeExportFileName + '.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    this.exporting = false;
  }

}

