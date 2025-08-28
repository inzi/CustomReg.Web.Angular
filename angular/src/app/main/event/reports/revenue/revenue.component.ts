import { Component, OnInit, Injector } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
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
        private currencyPipe: CurrencyPipe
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

    private formatCurrencyForExport(value: number): string {
        const currencyCode = this.event.settings.currencyCode;
        
        if (currencyCode === 'USD') {
            // USD always shows .00 even for whole numbers
            return this.currencyPipe.transform(value, currencyCode, 'symbol', '1.2-2');
        } else {
            // Other currencies: never show decimals
            return this.currencyPipe.transform(value, currencyCode, 'symbol', '1.0-0');
        }
    }

    exportRevenueToCSV() {
        const csvData = [];
        const headers = ['Payment Type', 'Total Revenue'];
        csvData.push(headers);

        // Add payment type rows
        if (this.paymentTotalForCreditCards() > 0) {
            csvData.push([
                this.l('JournalEntryCreditCard'),
                this.formatCurrencyForExport(this.paymentTotalForCreditCards())
            ]);
        }
        
        if (this.paymentTotalForType(this.paymentTypes.Cash) > 0) {
            csvData.push([
                this.l('JournalEntryCash'),
                this.formatCurrencyForExport(this.paymentTotalForType(this.paymentTypes.Cash))
            ]);
        }
        
        if (this.paymentTotalForType(this.paymentTypes.Check) > 0) {
            csvData.push([
                this.l('JournalEntryCheck'),
                this.formatCurrencyForExport(this.paymentTotalForType(this.paymentTypes.Check))
            ]);
        }
        
        if (this.paymentTotalForType(this.paymentTypes.PurchaseOrder) > 0) {
            csvData.push([
                this.l('JournalEntryPurchaseOrder'),
                this.formatCurrencyForExport(this.paymentTotalForType(this.paymentTypes.PurchaseOrder))
            ]);
        }
        
        if (this.paymentTotalForType(this.paymentTypes.Other) > 0) {
            csvData.push([
                this.l('JournalEntryOther'),
                this.formatCurrencyForExport(this.paymentTotalForType(this.paymentTypes.Other))
            ]);
        }
        
        if (this.paymentTotalForType(this.paymentTypes.Unknown) > 0) {
            csvData.push([
                this.l('JournalEntryUnknown'),
                this.formatCurrencyForExport(this.paymentTotalForType(this.paymentTypes.Unknown))
            ]);
        }

        // Add total row
        csvData.push([
            this.l('Total'),
            this.formatCurrencyForExport(this.paymentTotal())
        ]);

        // Convert to CSV string
        const csvString = csvData.map(row => row.join(',')).join('\n');

        // Create and trigger download
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', 'revenue_report.csv');
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    }

    exportCreditCardBreakdownToCSV() {
        const csvData = [];
        const headers = ['Credit Card Type', 'Total Revenue'];
        csvData.push(headers);

        // Add credit card type rows
        this.cardTypes.forEach(cardType => {
            const total = this.paymentTotalForCreditCardType(cardType);
            if (total > 0) {
                csvData.push([
                    cardType,
                    this.formatCurrencyForExport(total)
                ]);
            }
        });

        // Add total row
        csvData.push([
            this.l('Total'),
            this.formatCurrencyForExport(this.paymentTotalForCreditCards())
        ]);

        // Convert to CSV string
        const csvString = csvData.map(row => row.join(',')).join('\n');

        // Create and trigger download
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', 'credit_card_breakdown_report.csv');
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    }

}
