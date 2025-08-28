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

  // Export file name

  promoCodeExportFileName = "promo_codes";
  
  // Version of file name export that includes event name and date
  /*get promoCodeExportFileName() {
    const eventName = this.event?.name || 'Event';
    return eventName + '-PromoCodesReport-' + DateTime.now().toFormat('M-D');
  }*/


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

  // Format currency values for display
  formatCurrency(value: number): string {
    if (value == null || isNaN(value)) {
      return '0';
    }

    const currencyCode = this.event?.settings?.currencyCode || 'USD';
    
    // Only USD should show decimal places (.00), all others should be whole numbers
    const useDecimals = currencyCode === 'USD';
    
    try {
      const formatter = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currencyCode,
        minimumFractionDigits: useDecimals ? 2 : 0,
        maximumFractionDigits: useDecimals ? 2 : 0,
        currencyDisplay: 'symbol',
      });
      
      return formatter.format(value);
    } catch (error) {
      // Fallback if currency code is invalid
      const decimals = useDecimals ? 2 : 0;
      return `${currencyCode} ${value.toFixed(decimals)}`;
    }
  }

  // Export the data as a CSV file
  export() {
    if (!this.dataFiltered || this.dataFiltered.length === 0) {
      this.message.warn(this.l('NoDataToExport'));
      return;
    }

    this.exporting = true;
    
    try {
      // Add BOM for UTF-8 encoding
      let csvContent = '\uFEFF';
      // Add headers
      const headers = this.promoCodeCols.map(col => col.header);
      csvContent += headers.join(',') + '\n';
      
      // Add data rows with formatted currency
      this.dataFiltered.forEach(row => {
        // Use the same formatting method as display
        const formattedSales = this.formatCurrency(row.sales);
        
        const rowData = [
          `"${row.code || ''}"`,
          `"${row.type || ''}"`,
          `"${row.description || ''}"`,
          `"${row.quantity || 0}"`,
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
        // Clean up memory
        URL.revokeObjectURL(url); 
        
        this.notify.success(this.l('ExportedSuccessfully'));
      } else {
        throw new Error('Download not supported');
      }
    } catch (error) {
      console.error('Export error:', error);
      this.message.error(this.l('ExportFailed'));
    } finally {
      this.exporting = false;
    }
  }

}

