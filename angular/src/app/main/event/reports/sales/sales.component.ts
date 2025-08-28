import { Component, OnInit, ViewChild, Injector } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ReportsServiceProxy, SalesReportDto, TicketSalesReportDto, RegistrantStatus } from '@shared/service-proxies/service-proxies';

import { DateTime, Interval } from 'luxon';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';

class ProductRow {
    name: string;
    displayOrder: number;
    quantity: number;
    totalPrice: number;

    pricePoints: ProductPricePointRow[];

    constructor(name, displayOrder, items: SalesReportDto[]) {
        this.name = name;
        this.displayOrder = displayOrder;
        this.quantity = _.sumBy(items, t => t.quantity);
        this.totalPrice = _.sumBy(items, t => t.totalPrice);

        let packagePricePointGrouping = _.groupBy(items, row => row.priceAfterDiscount);
        this.pricePoints = _.map(packagePricePointGrouping, (value, key) => new ProductPricePointRow(key, value));
        this.pricePoints = _.sortBy(this.pricePoints, (a) => a.pricePoint);
    }
}

class ProductPricePointRow {
    pricePoint: number;
    quantity: number;
    totalPrice: number;

    constructor(pricePoint, items: SalesReportDto[]) {
        this.pricePoint = pricePoint;
        this.quantity = _.sumBy(items, t => t.quantity);
        this.totalPrice = _.sumBy(items, t => t.totalPrice);
    }
}

class TicketRow {
    name: string;
    quantity: number;

    constructor(name, quantity) {
        this.name = name;
        this.quantity = quantity;
    }
}

@Component({
    selector: 'app-sales',
    templateUrl: './sales.component.html',
    styleUrls: ['./sales.component.css'],
    animations: [appModuleAnimation()]
})
export class SalesComponent extends AppComponentBase implements OnInit {

    loading = false;
    data: SalesReportDto[] = [];

    packages: ProductRow[] = [];
    packagesTotalPrice: number;
    packagesTotalQuantity: number;

    packagesPricePoints: ProductPricePointRow[] = [];

    selections: ProductRow[] = [];
    selectionsTotalPrice: number;
    selectionsTotalQuantity: number;

    selectionsPricePoints: ProductPricePointRow[] = [];

    loadingTickets = false;
    tickets: TicketSalesReportDto[] = [];
    ticketsFiltered: TicketRow[] = [];
    ticketsCount = 0;

    packagesPricePointsExpanded = false;
    selectionsPricePointsExpanded = false;

    // Filters
    selectedDateRange: Array<Date> = undefined;

    registrantTypes = this.event.registrantTypes;
    registrantType = '';
    status: RegistrantStatus;
    public packagesGroupedByRegistrantType: any;

    constructor(
        injector: Injector,
        private reportsService: ReportsServiceProxy,
        private currencyPipe: CurrencyPipe
    ) {
        super(injector);
    }

    ngOnInit() {
        this.loading = true;
        this.reportsService.getSalesReport(this.event.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                this.data = result;
                this.resetFilters();
            });

        this.loadingTickets = true;
        this.reportsService.getTicketSalesReport(this.event.id)
            .pipe(finalize(() => this.loadingTickets = false))
            .subscribe(result => {
                this.tickets = result;
                this.ticketsCount = _.sumBy(result, t => t.quantity);
                this.resetFilters();
            });

    }


    resetFilters() {
        this.selectedDateRange = undefined;
        this.registrantType = '';
        this.status = undefined;
        this.filter();
    }

    filter() {
        //products
        let dataFiltered = this.data;

        if (this.selectedDateRange) {
            dataFiltered = dataFiltered.filter(x =>
                Interval.fromDateTimes(this.selectedDateRange[0],this.selectedDateRange[1]).contains(x.creationTime)

                // x.creationTime.isBetween(
                //     moment.utc(this.selectedDateRange[0].toDateString()).startOf('day'), //strip timezone info from date. daterangepicker is in local time which gives different data for different users
                //     moment.utc(this.selectedDateRange[1].toDateString()).endOf('day'))
            );
        }

        if (this.registrantType) {
            dataFiltered = dataFiltered.filter(x => x.type === this.registrantType);
        }
        if (this.status) {
            dataFiltered = dataFiltered.filter(x => x.status === this.status);
        }

        let packages = dataFiltered.filter(p => p.package).sort((a, b) =>
            a.package.displayOrder ?
                a.package.displayOrder - b.package.displayOrder :
                a.package.name.localeCompare(b.package.name)
        );
        let packageGrouping = _.groupBy(packages, p => p.package.id)
        this.packages = _.map(packageGrouping, (value, key) => new ProductRow(value[0].package.name, value[0].package.displayOrder, value));
        this.packages = this.packages.sort((a,b) => a.displayOrder - b.displayOrder);
        this.packagesTotalPrice = _.sumBy(this.packages, x => x.totalPrice);
        this.packagesTotalQuantity = _.sumBy(this.packages, x => x.quantity);

        let selections = dataFiltered.filter(p => p.selection).sort((a, b) =>
            a.selection.displayOrder ?
                a.selection.displayOrder - b.selection.displayOrder :
                a.selection.name.localeCompare(b.selection.name)
        );
        let selectionGrouping = _.groupBy(selections, p => p.selection.id);
        this.selections = _.map(selectionGrouping, (value, key) => new ProductRow(value[0].selection.name, value[0].selection.displayOrder, value));
        this.selections = this.selections.sort((a,b) => a.displayOrder - b.displayOrder);
        this.selectionsTotalPrice = _.sumBy(this.selections, x => x.totalPrice);
        this.selectionsTotalQuantity = _.sumBy(this.selections, x => x.quantity);


        //tickets
        let ticketsDataFiltered = this.tickets;

        if (this.registrantType) {
            ticketsDataFiltered = ticketsDataFiltered.filter(x => x.type === this.registrantType);
        }
        if (this.status) {
            ticketsDataFiltered = ticketsDataFiltered.filter(x => x.status === this.status);
        }

        if (this.selectedDateRange) {
            ticketsDataFiltered = this.tickets.filter(x =>
                Interval.fromDateTimes(this.selectedDateRange[0],this.selectedDateRange[1]).contains(x.creationTime)

                // x.creationTime.isBetween(
                //     moment.utc(this.selectedDateRange[0].toDateString()).startOf('day'), //strip timezone info from date. daterangepicker is in local time which gives different data for different users
                //     moment.utc(this.selectedDateRange[1].toDateString()).endOf('day'))
            );
        }

        let ticketsByNameGrouping = _.groupBy(ticketsDataFiltered, x => x.name);
        this.ticketsFiltered = _.map(ticketsByNameGrouping, (value, key) => new TicketRow(key, _.sumBy(value, t => t.quantity))).sort((a, b) => a.name.localeCompare(b.name));
    }

    private formatCurrencyForExport(value: number): string {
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
            return `${currencyCode === 'USD' ? '$' : currencyCode + ' '}${value.toFixed(decimals)}`;
        }
    }

    exportPackagesToCSV() {
        const csvData = [];
        
        // Different headers based on drill mode
        const headers = this.packagesPricePointsExpanded 
            ? ['Package Name', 'Price', 'Quantity', 'Total Sales']
            : ['Package Name', 'Quantity', 'Total Sales'];
        csvData.push(headers);

        // Add data rows
        this.packages.forEach(package_ => {
            if (this.packagesPricePointsExpanded) {
                // Add individual price points (drill-down mode)
                package_.pricePoints.forEach(pricing => {
                    csvData.push([
                        package_.name,
                        this.formatCurrencyForExport(pricing.pricePoint),
                        pricing.quantity,
                        this.formatCurrencyForExport(pricing.totalPrice)
                    ]);
                });
                // Add subtotal for this package
                csvData.push([
                    package_.name + ' Total',
                    '',
                    package_.quantity,
                    this.formatCurrencyForExport(package_.totalPrice)
                ]);
            } else {
                // Add summary row only (drill-up mode - no price column)
                csvData.push([
                    package_.name,
                    package_.quantity,
                    this.formatCurrencyForExport(package_.totalPrice)
                ]);
            }
        });

        // Add grand total
        if (this.packagesPricePointsExpanded) {
            csvData.push([
                'Total',
                '',
                this.packagesTotalQuantity,
                this.formatCurrencyForExport(this.packagesTotalPrice)
            ]);
        } else {
            csvData.push([
                'Total',
                this.packagesTotalQuantity,
                this.formatCurrencyForExport(this.packagesTotalPrice)
            ]);
        }

        // Convert to CSV string
        const csvString = csvData.map(row => row.join(',')).join('\n');

        // Create and trigger download
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', 'packages_report.csv');
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    }

    exportSelectionsToCSV() {
        const csvData = [];
        
        // Different headers based on drill mode
        const headers = this.selectionsPricePointsExpanded 
            ? ['Selection Name', 'Price', 'Quantity', 'Total Sales']
            : ['Selection Name', 'Quantity', 'Total Sales'];
        csvData.push(headers);

        // Add data rows
        this.selections.forEach(selection => {
            if (this.selectionsPricePointsExpanded) {
                // Add individual price points (drill-down mode)
                selection.pricePoints.forEach(pricing => {
                    csvData.push([
                        selection.name,
                        this.formatCurrencyForExport(pricing.pricePoint),
                        pricing.quantity,
                        this.formatCurrencyForExport(pricing.totalPrice)
                    ]);
                });
                // Add subtotal for this selection
                csvData.push([
                    selection.name + ' Total',
                    '',
                    selection.quantity,
                    this.formatCurrencyForExport(selection.totalPrice)
                ]);
            } else {
                // Add summary row only (drill-up mode - no price column)
                csvData.push([
                    selection.name,
                    selection.quantity,
                    this.formatCurrencyForExport(selection.totalPrice)
                ]);
            }
        });

        // Add grand total
        if (this.selectionsPricePointsExpanded) {
            csvData.push([
                'Total',
                '',
                this.selectionsTotalQuantity,
                this.formatCurrencyForExport(this.selectionsTotalPrice)
            ]);
        } else {
            csvData.push([
                'Total',
                this.selectionsTotalQuantity,
                this.formatCurrencyForExport(this.selectionsTotalPrice)
            ]);
        }

        // Convert to CSV string
        const csvString = csvData.map(row => row.join(',')).join('\n');

        // Create and trigger download
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', 'selections_report.csv');
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    }

    exportTicketsToCSV() {
        const csvData = [];
        const headers = ['Ticket Name', 'Quantity'];
        csvData.push(headers);

        // Add data rows
        this.ticketsFiltered.forEach(ticket => {
            csvData.push([
                ticket.name,
                ticket.quantity
            ]);
        });

        // Add total row
        csvData.push([
            'Total',
            this.ticketsCount
        ]);

        // Convert to CSV string
        const csvString = csvData.map(row => row.join(',')).join('\n');

        // Create and trigger download
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', 'tickets_report.csv');
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    }

}
