import { Component, OnInit, Injector } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { fadeInOutAnimation } from '@shared/animations/componentTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ReportsServiceProxy, RevenueReportDto, JournalEntryType } from '@shared/service-proxies/service-proxies';

import * as moment from 'moment';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { Interval } from 'luxon';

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



    filter() {
        this.dataFiltered = this.data;

        if (this.selectedDateRange) {
            this.dataFiltered = this.dataFiltered.filter(x =>
                (
                Interval.fromDateTimes(this.selectedDateRange[0],this.selectedDateRange[1]).contains(x.transactionDate)
                ||
                Interval.fromDateTimes(this.selectedDateRange[0],this.selectedDateRange[1]).contains(x.creationTime)
                )
            );
        }
    }
    // paymentTotalForType(type: number): number {
    //     return this.dataFiltered ? _.sumBy(this.dataFiltered.filter(x => x.type === type), x => x.amount) : 0;
    // }
    // paymentTotalForCreditCards(): number {
    //     return this.dataFiltered ? _.sumBy(this.dataFiltered.filter(x => this.isCreditCardTransaction(x.type)), x => x.amount) : 0;
    // }
    // paymentTotal(): number {
    //     return this.dataFiltered ? _.sumBy(this.dataFiltered, x => x.amount) : 0;
    // }
    // paymentTotalForCreditCardType(type: string): number {
    //     return _.sumBy(this.dataFiltered.filter(x =>
    //         this.isCreditCardTransaction(x.type)
    //         && x.cardType === type), x => x.amount);
    // }


    // paymentTotalForType(type: number): number {
    //     return this.dataFiltered ? _.sumBy(this.dataFiltered.filter(x => x.type === type), x => x.productSalesFeesTaxesTotalPrice) : 0;
    // }
    // paymentTotalForCreditCards(): number {
    //     return this.dataFiltered ? _.sumBy(this.dataFiltered.filter(x => this.isCreditCardTransaction(x.type)), x => x.productSalesFeesTaxesTotalPrice) : 0;
    // }
    // paymentTotal(): number {
    //     return this.dataFiltered ? _.sumBy(this.dataFiltered, x => x.productSalesFeesTaxesTotalPrice) : 0;
    // }
    paymentTotalForType(type: number): number {
        return this.dataFiltered ? _.sumBy(this.dataFiltered.filter(x => x.type === type), x => x.amount) : 0;
    }
    paymentTotalForCreditCards(): number {
        return this.dataFiltered ? _.sumBy(this.dataFiltered.filter(x => this.isCreditCardTransaction(x.type)), x => x.amount) : 0;
    }
    paymentTotal(): number {
        return this.dataFiltered ? _.sumBy(this.dataFiltered, x => x.amount) : 0;
    }
    serviceFeesTotal(): number {
        return this.dataFiltered ? _.sumBy(this.dataFiltered, x => x.serviceFees) : 0;
    }

    taxationFeesTotal(): number {
        return this.dataFiltered ? _.sumBy(this.dataFiltered, x => x.taxationFees) : 0;
    }

    // paymentTotalForCreditCardType(type: string): number {
    //     return _.sumBy(this.dataFiltered.filter(x =>
    //         this.isCreditCardTransaction(x.type)
    //         && x.cardType === type), x => x.productSalesFeesTaxesTotalPrice);
    // }

    paymentTotalForCreditCardType(type: string): number {
        return _.sumBy(this.dataFiltered.filter(x =>
            this.isCreditCardTransaction(x.type)
            && x.cardType === type), x => x.amount);
    }
    
    exportToExcel(): void {
        const csvData = [];
        const headers = ['Payment Type', 'Total Revenue'];
        csvData.push(headers);

        // Create currency formatter
        const formatter = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: this.event.settings.currencyCode,
            minimumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
            maximumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
            currencyDisplay: 'symbol'
        });

        // Add credit card data
        if (this.paymentTotalForCreditCards() > 0) {
            csvData.push([
                `"${this.l('JournalEntryCreditCard')}"`,
                `"${formatter.format(this.paymentTotalForCreditCards())}"`
            ]);
        }

        // Add other payment types
        if (this.paymentTotalForType(this.paymentTypes.Cash)) {
            csvData.push([
                `"${this.l('JournalEntryCash')}"`,
                `"${formatter.format(this.paymentTotalForType(this.paymentTypes.Cash))}"`
            ]);
        }

        if (this.paymentTotalForType(this.paymentTypes.Check)) {
            csvData.push([
                `"${this.l('JournalEntryCheck')}"`,
                `"${formatter.format(this.paymentTotalForType(this.paymentTypes.Check))}"`
            ]);
        }

        if (this.paymentTotalForType(this.paymentTypes.PurchaseOrder)) {
            csvData.push([
                `"${this.l('JournalEntryPurchaseOrder')}"`,
                `"${formatter.format(this.paymentTotalForType(this.paymentTypes.PurchaseOrder))}"`
            ]);
        }

        if (this.paymentTotalForType(this.paymentTypes.Other)) {
            csvData.push([
                `"${this.l('JournalEntryOther')}"`,
                `"${formatter.format(this.paymentTotalForType(this.paymentTypes.Other))}"`
            ]);
        }

        if (this.paymentTotalForType(this.paymentTypes.Unknown)) {
            csvData.push([
                `"${this.l('JournalEntryUnknown')}"`,
                `"${formatter.format(this.paymentTotalForType(this.paymentTypes.Unknown))}"`
            ]);
        }

        // Add total
        csvData.push([
            `"${this.l('Total')}"`,
            `"${formatter.format(this.paymentTotal())}"`
        ]);

        // Add service fees if enabled
        if (this.event.settings.enableServiceFee) {
            csvData.push([]); // Empty row for separation
            csvData.push([`"${this.l('ServiceFees')}"`]);
            csvData.push([
                `"${this.event.settings.defaultServiceFeeLabel}"`,
                `"${formatter.format(this.serviceFeesTotal())}"`
            ]);
        }

        // Add taxation fees if enabled
        if (this.event.settings.enableTaxationFee) {
            csvData.push([]); // Empty row for separation
            csvData.push([`"${this.l('TaxationFee')}"`]);
            csvData.push([
                `"${this.event.settings.defaultTaxationFeeLabel}"`,
                `"${formatter.format(this.taxationFeesTotal())}"`
            ]);
        }

        this.downloadCSV(csvData, `revenue_report_${moment().format('YYYY-MM-DD')}`);
    }

    exportCreditCardTypesToExcel(): void {
        const csvData = [];
        const headers = ['Credit Card Type', 'Total Revenue'];
        csvData.push(headers);

        // Create currency formatter
        const formatter = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: this.event.settings.currencyCode,
            minimumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
            maximumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
            currencyDisplay: 'symbol'
        });

        // Add credit card type data
        this.cardTypes.forEach(cardType => {
            csvData.push([
                `"${cardType}"`,
                `"${formatter.format(this.paymentTotalForCreditCardType(cardType))}"`
            ]);
        });

        // Add total
        csvData.push([
            `"${this.l('Total')}"`,
            `"${formatter.format(this.paymentTotalForCreditCards())}"`
        ]);

        this.downloadCSV(csvData, `credit_card_types_report_${moment().format('YYYY-MM-DD')}`);
    }

    exportRevenueToCSV(): void {
        this.exportToExcel();
    }

    exportCreditCardBreakdownToCSV(): void {
        this.exportCreditCardTypesToExcel();
    }

    private downloadCSV(csvData: any[], filename: string): void {
        // Add BOM for UTF-8 encoding helps the weird currency symbols display correctly
        const csvContent = '\uFEFF' + csvData.map(row => row.join(',')).join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `${filename}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    }
}
