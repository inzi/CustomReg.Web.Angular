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
    sales: number
  }[];


  loading = false;

  //columns

  promoCodeCols = [
    { field: 'code', header: this.l('PromoCode') },
    { field: 'type', header: this.l('Type') },
    { field: 'description', header: this.l('Description') },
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
    this.filter();
  }

  filter() {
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
      sales: _.sumBy(grouping[key], g => g.salesLedgerProductSalesTotalPrice)
    }));
  }

}

