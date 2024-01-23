import { Component, OnInit, Injector } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { fadeInOutAnimation } from '@shared/animations/componentTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ReportsServiceProxy, RevenueReportDto, JournalEntryType } from '@shared/service-proxies/service-proxies';

import { DateTime,Interval } from 'luxon';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'app-revenue',
    templateUrl: './revenue.component.html',
    styleUrls: ['./revenue.component.css'],
    animations: [appModuleAnimation(), fadeInOutAnimation()]
})
export class RevenueComponent extends AppComponentBase implements OnInit {

    constructor(
        injector: Injector,
        private reportsService: ReportsServiceProxy,
    ) {
        super(injector);
    }

    data: RevenueReportDto[];
    dataFiltered: RevenueReportDto[];

    showCreditCardBreakdown = false;
    showDetails = false;

    loading = false;

    // Filters

    selectedDateRange: Date[] = undefined;

    // PaymentTypes Breakdown Section

    paymentTypes = JournalEntryType;

    // CreditCardBreakdown Section

    cardTypes: string[] = [];

    ngOnInit() {
        this.loading = true;
        this.reportsService.getRevenueReport(this.event.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                this.data = result;
                this.dataFiltered = this.data;
                this.cardTypes = _.uniqBy(this.data, x => x.cardType)
                    .filter(x => x.cardType)
                    .map(x => x.cardType);
                this.resetFilters();
            });
    }

    resetFilters() {
        this.selectedDateRange = undefined;
        this.filter();
    }

    paymentTotalForType(type: number): number {
        return this.dataFiltered ? _.sumBy(this.dataFiltered.filter(x => x.type === type), x => x.amount) : 0;
    }
    paymentTotalForCreditCards(): number {
        return this.dataFiltered ? _.sumBy(this.dataFiltered.filter(x => this.isCreditCardTransaction(x.type)), x => x.amount) : 0;
    }
    paymentTotal(): number {
        return this.dataFiltered ? _.sumBy(this.dataFiltered, x => x.amount) : 0;
    }

    filter() {
        this.dataFiltered = this.data;

        if (this.selectedDateRange) {
            this.dataFiltered = this.dataFiltered.filter(x =>
                (
                Interval.fromDateTimes(this.selectedDateRange[0],this.selectedDateRange[1]).contains(x.transactionDate)
                ||
                Interval.fromDateTimes(this.selectedDateRange[0],this.selectedDateRange[1]).contains(x.creationTime)
                )
                // (x.transactionDate || x.creationTime).isBetween(
                //     moment.utc(this.selectedDateRange[0].toDateString()).startOf('day'), //strip timezone info from date. daterangepicker is in local time which gives different data for different users
                //     moment.utc(this.selectedDateRange[1].toDateString()).endOf('day'))
            );
        }
    }

    paymentTotalForCreditCardType(type: string): number {
        return _.sumBy(this.dataFiltered.filter(x =>
            this.isCreditCardTransaction(x.type)
            && x.cardType === type), x => x.amount);
    }

}
