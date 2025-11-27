import { Component, OnInit, ViewChild, Injector } from '@angular/core';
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
    packagesGroupedByRegistrantType = false;

    // Filters
    selectedDateRange: Array<Date> = undefined;

    registrantTypes = this.event.registrantTypes;
    registrantType = '';
    status: RegistrantStatus;

    constructor(
        injector: Injector,
        private reportsService: ReportsServiceProxy,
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
            );
        }

        let ticketsByNameGrouping = _.groupBy(ticketsDataFiltered, x => x.name);
        this.ticketsFiltered = _.map(ticketsByNameGrouping, (value, key) => new TicketRow(key, _.sumBy(value, t => t.quantity))).sort((a, b) => a.name.localeCompare(b.name));
    }

    exportPackagesToCSV() {
        // Add BOM for UTF-8 encoding
        let csvString = '\uFEFF';
        
        const csvData = [];
        const headers = this.packagesPricePointsExpanded ? 
            ['Package Name', 'Price', 'Quantity', 'Total Sales'] :
            ['Package Name', 'Quantity', 'Total Sales'];
        csvData.push(headers);

        // Create currency formatter
        const formatter = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: this.event.settings.currencyCode,
            minimumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
            maximumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
            currencyDisplay: 'symbol'
        });

        // Add data rows
        this.packages.forEach(package_ => {
            if (this.packagesPricePointsExpanded) {
                // Add individual price points
                package_.pricePoints.forEach(pricing => {
                    csvData.push([
                        `"${package_.name}"`,
                        `"${formatter.format(pricing.pricePoint)}"`,
                        pricing.quantity,
                        `"${formatter.format(pricing.totalPrice)}"`
                    ]);
                });
                // Add subtotal for this package
                csvData.push([
                    `"${package_.name} Total"`,
                    '',
                    package_.quantity,
                    `"${formatter.format(package_.totalPrice)}"`
                ]);
            } else {
                // Add summary row only
                csvData.push([
                    `"${package_.name}"`,
                    package_.quantity,
                    `"${formatter.format(package_.totalPrice)}"`
                ]);
            }
        });

        // Add grand total
        csvData.push([
            '"Total"',
            ...(this.packagesPricePointsExpanded ? [''] : []),
            this.packagesTotalQuantity,
            `"${formatter.format(this.packagesTotalPrice)}"`
        ]);

        // Convert to CSV string
        csvString += csvData.map(row => row.join(',')).join('\n');

        // Create and trigger download
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `packages_report_${this.packagesPricePointsExpanded ? 'expanded' : 'collapsed'}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    }

    exportSelectionsToCSV() {
        // Add BOM for UTF-8 encoding
        let csvString = '\uFEFF';
        
        const csvData = [];
        const headers = this.selectionsPricePointsExpanded ? 
            ['Selection Name', 'Price', 'Quantity', 'Total Sales'] :
            ['Selection Name', 'Quantity', 'Total Sales'];
        csvData.push(headers);

        // Create currency formatter
        const formatter = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: this.event.settings.currencyCode,
            minimumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
            maximumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
            currencyDisplay: 'symbol'
        });

        // Add data rows
        this.selections.forEach(selection => {
            if (this.selectionsPricePointsExpanded) {
                // Add individual price points
                selection.pricePoints.forEach(pricing => {
                    csvData.push([
                        `"${selection.name}"`,
                        `"${formatter.format(pricing.pricePoint)}"`,
                        pricing.quantity,
                        `"${formatter.format(pricing.totalPrice)}"`
                    ]);
                });
                // Add subtotal for this selection
                csvData.push([
                    `"${selection.name} Total"`,
                    '',
                    selection.quantity,
                    `"${formatter.format(selection.totalPrice)}"`
                ]);
            } else {
                // Add summary row only
                csvData.push([
                    `"${selection.name}"`,
                    selection.quantity,
                    `"${formatter.format(selection.totalPrice)}"`
                ]);
            }
        });

        // Add grand total
        csvData.push([
            '"Total"',
            ...(this.selectionsPricePointsExpanded ? [''] : []),
            this.selectionsTotalQuantity,
            `"${formatter.format(this.selectionsTotalPrice)}"`
        ]);

        // Convert to CSV string
        csvString += csvData.map(row => row.join(',')).join('\n');

        // Create and trigger download
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `selections_report_${this.selectionsPricePointsExpanded ? 'expanded' : 'collapsed'}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    }

    exportTicketsToCSV() {
        const csvData = [];
        const headers = ['Ticket', 'Quantity'];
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

        // Create and download file
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'tickets_report.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}
