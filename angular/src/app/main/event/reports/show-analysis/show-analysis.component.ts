import { Component, OnInit, Injector, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ExportComponentBase } from '../../exports/export-component-base.component';
import { ReportsServiceProxy, RegistrantStatus, EventServiceProxy } from '@shared/service-proxies/service-proxies';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';

interface TimeData {
    timeStart: Date;
    timeEnd: Date;
    packages: { [key: string]: {
        count: number;
        totalRevenue: number;
        totalDiscounts: number;
        pricePoints: { [key: string]: {
            count: number;
            totalRevenue: number;
            totalDiscounts: number;
        }};
    }};
    selections: { [key: string]: {
        count: number;
        totalRevenue: number;
        totalDiscounts: number;
        pricePoints: { [key: string]: {
            count: number;
            totalRevenue: number;
            totalDiscounts: number;
        }};
    }};
}

@Component({
    selector: 'app-show-analysis',
    templateUrl: './show-analysis.component.html',
    styleUrls: ['./show-analysis.component.less'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ShowAnalysisComponent extends ExportComponentBase implements OnInit {
    get fileName() {
        const expanded = this.pricePointsExpanded ? '_Expanded' : '';
        const split = this.splitTableExpanded ? '_Split' : '';
        const timeWindow = this.timeWindow.charAt(0).toUpperCase() + this.timeWindow.slice(1);
        return `${this.event.name}_Show_Analysis_${timeWindow}${expanded}${split}.csv`;
    }

    constructor(
        injector: Injector,
        private _reportsService: ReportsServiceProxy,
        private _eventService: EventServiceProxy,
        private _cdr: ChangeDetectorRef
    ) {
        super(injector);
    }

    data = [];
    loading = true;
    stillFetching = true;
    weeklyData: TimeData[] = [];
    dateRange: Date[] = [];
    analysisStartDate: Date;
    analysisEndDate: Date;
    showCount = true;
    showRevenue = true;
    showDiscounts = true;
    timeWindow: 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' = 'yearly';
    timeRanges: Date[] = [];
    exporting = false;
    status: RegistrantStatus = null;
    hideEmptyColumns = false;
    // For Collapsing the filters card
    filtersCollapsed = true;
    allProducts: string[] = [];
    allSelections: string[] = [];
    splitTableExpanded = false;
    selectedTable: 'count' | 'revenue' | 'discounts' = 'count';
    pricePointsExpanded = false;

    // For saving/loading definitions
    saveAs = '';
    definitions = new Array<string>();
    selectedDefinition = '';
    bsConfig = BsDatepickerConfig;

    // Default values for filters
    private defaultDateRange: Date[];
    private defaultTimeWindow: 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' = 'yearly';
    private defaultShowCount = true;
    private defaultShowRevenue = true;
    private defaultShowDiscounts = false;
    private defaultStatus: RegistrantStatus = null;
    private defaultHideEmptyColumns = false;

    // Cache for expensive calculations
    private _displayItemsCache: { name: string; 
        pricePoint?: number; 
        isTotalRow?: boolean; 
        isSelection?: boolean; 
        isPackagesTotal?: boolean;
        isSelectionsTotal?: boolean 
      }[] = [];
    private _filteredWeeklyDataCache: TimeData[] = [];
    private _lastFilterState = '';

    ngOnInit() {
        this.initializeAnalysisDates();
        // Store initial values as defaults after initialization
        this.defaultDateRange = [...this.dateRange];
        this.defaultTimeWindow = this.timeWindow;
        this.defaultStatus = this.status;

        // Set initial values for show filters
        this.showCount = this.defaultShowCount;
        this.showRevenue = this.defaultShowRevenue;
        this.showDiscounts = this.defaultShowDiscounts;

        // Load saved definitions
        this.loadDefinitions();

        // Get all products and selections for the event
        this._eventService.getPackagesForDisplay(this.event.id).subscribe((result) => {
            this.allProducts = result.map((p) => p.name);
        });

        this._eventService.getSelectionsForDisplay(this.event.id).subscribe((result) => {
            this.allSelections = result.map((s) => s.name);
        });

        this.loading = true;
        this.stillFetching = true;
        this.data = [];
        this.fetchDataChunk();
    }

    fetchDataChunk(): void {
        if (!this.stillFetching) {
            return;
        }

        this._reportsService
            .getRegistrantsFullExport(this.event.id)
            .pipe(
                finalize(() => {
                    this.loading = false;
                })
            )
            .subscribe((result) => {
                if (result.items.length > 0) {
                    const mappedChunk = this.mapchunktodata(result.items);
                    this.data = [...this.data, ...mappedChunk];
                    this.stillFetching = false;
                    
                    if (this.data && this.data.length > 0) {
                        let minCreationDate = this.data.reduce((min, item) => {
                            return item.creationTime < min ? item.creationTime : min;
                        }, this.data[0].creationTime);

                        this.analysisStartDate = new Date(minCreationDate);

                        this.dateRange = [this.analysisStartDate, this.analysisEndDate];

                        this.defaultDateRange = [...this.dateRange];

                        this.calculateTimeRanges();
                    }
                    this.processData();
                } else {
                    this.stillFetching = false;
                    this.processData();
                }
            });
    }

    mapchunktodata(data: any[]): any[] {
        return data.map((dto) => {
            const baseItem = {
                packageName: _.get(dto, 'salesLedger.packageSale.package.name', ''),
                creationTime: new Date(_.get(dto, 'salesLedger.packageSale.creationTime', '')),
                packageSalesPrice: _.get(dto, 'salesLedger.packageSale.salesPrice', ''),
                packageDiscountAmount: _.get(dto, 'salesLedger.packageSale.discountAmount', ''),
                packageTotalPrice: _.get(dto, 'salesLedger.packageSale.totalPrice', ''),
                status: _.get(dto, 'status', null),
                selections: []
            };

            // Add selections data
            const selectionSales = _.get(dto, 'salesLedger.selectionSales', []);
            selectionSales.forEach(selectionSale => {
                baseItem.selections.push({
                    name: selectionSale.selection.name,
                    creationTime: new Date(selectionSale.creationTime),
                    salesPrice: selectionSale.salesPrice,
                    discountAmount: selectionSale.discountAmount,
                    totalPrice: selectionSale.totalPrice,
                    quantity: selectionSale.quantity
                });
            });

            return baseItem;
        });
    }

    private initializeAnalysisDates() {
        this.analysisStartDate = this.event.startDay.toJSDate();
        this.analysisEndDate = this.event.endDay.toJSDate();
        this.dateRange = [this.analysisStartDate, this.analysisEndDate];
        this.calculateTimeRanges();
    }

    onDateRangeChange() {
        if (this.dateRange && this.dateRange.length === 2) {
            this.analysisStartDate = this.dateRange[0];
            this.analysisEndDate = this.dateRange[1];
            this.calculateTimeRanges();
            this.processData();
        }
    }

    private calculateTimeRanges() {
        this.timeRanges = [];
        let currentDate = new Date(this.analysisStartDate);
        let endDate = new Date(this.analysisEndDate);

        // Set the time to start of day for start date and end of day for end date
        currentDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);

        if (this.timeWindow === 'weekly') {
            // Find the previous Sunday
            while (currentDate.getDay() !== 0) {
                currentDate.setDate(currentDate.getDate() - 1);
            }
            // Find the next Saturday
            while (endDate.getDay() !== 6) {
                endDate.setDate(endDate.getDate() + 1);
            }
        } else if (this.timeWindow !== 'hourly') {
            // For non-hourly views, ensure we're at the start of the day
            currentDate.setHours(0, 0, 0, 0);
        } else {
            // For hourly view, set minutes, seconds, and ms to 0
            currentDate.setMinutes(0, 0, 0);
        }

        while (currentDate <= endDate) {
            this.timeRanges.push(new Date(currentDate));

            switch (this.timeWindow) {
                case 'hourly':
                    currentDate.setHours(currentDate.getHours() + 1);
                    break;
                case 'daily':
                    currentDate.setDate(currentDate.getDate() + 1);
                    break;
                case 'weekly':
                    currentDate.setDate(currentDate.getDate() + 7);
                    break;
                case 'monthly':
                    currentDate.setMonth(currentDate.getMonth() + 1);
                    currentDate.setDate(1);
                    break;
                case 'yearly':
                    currentDate.setFullYear(currentDate.getFullYear() + 1);
                    currentDate.setMonth(0);
                    currentDate.setDate(1);
                    break;
            }
        }
    }

    private getTimeRangeEnd(startDate: Date): Date {
        const endDate = new Date(startDate);
        switch (this.timeWindow) {
            case 'hourly':
                endDate.setHours(endDate.getHours() + 1);
                break;
            case 'daily':
                endDate.setDate(endDate.getDate() + 1);
                break;
            case 'weekly':
                endDate.setDate(endDate.getDate() + 6); // Add 6 days to get to Saturday
                break;
            case 'monthly':
                endDate.setMonth(endDate.getMonth() + 1);
                endDate.setDate(1);
                break;
            case 'yearly':
                endDate.setFullYear(endDate.getFullYear() + 1);
                endDate.setMonth(0);
                endDate.setDate(1);
                break;
        }
        return endDate;
    }

    private processData() {
        if (!this.data || this.data.length === 0) {
            this.weeklyData = [];
            this._cdr.markForCheck();
            return;
        }

        // Clear caches when processing new data
        this._displayItemsCache = [];
        this._filteredWeeklyDataCache = [];
        this._lastFilterState = '';

        // Filter data by status if status is selected
        let filteredData = this.data;
        if (this.status !== null) {
            filteredData = this.data.filter((item) => item.status === this.status);
        }

        this.aggregateData(filteredData);
        this._cdr.markForCheck();
    }

    private aggregateData(dataToAggregate: any[] = this.data) {
        this.weeklyData = this.timeRanges.map((startDate) => {
            const endDate = this.getTimeRangeEnd(startDate);

            const timeData: TimeData = {
                timeStart: startDate,
                timeEnd: endDate,
                packages: {} as { [key: string]: {
                    count: number;
                    totalRevenue: number;
                    totalDiscounts: number;
                    pricePoints: { [key: string]: {
                        count: number;
                        totalRevenue: number;
                        totalDiscounts: number;
                    }};
                }},
                selections: {} as { [key: string]: {
                    count: number;
                    totalRevenue: number;
                    totalDiscounts: number;
                    pricePoints: { [key: string]: {
                        count: number;
                        totalRevenue: number;
                        totalDiscounts: number;
                    }};
                }}
            };

            const uniquePackageNamesInput = dataToAggregate.map(item => item.packageName);
            const uniquePackageNames = _.uniq(uniquePackageNamesInput)
                                          .filter(name => typeof name === 'string' && name.trim() !== '')
                                          .sort();

            // Get unique selection names
            const uniqueSelectionNames = _.uniq(
                dataToAggregate.reduce((acc, item) => {
                    if (item.selections && Array.isArray(item.selections)) {
                        return [...acc, ...item.selections.map(s => s.name)];
                    }
                    return acc;
                }, [] as string[])
            ).filter(name => typeof name === 'string' && name.trim() !== '').sort();

            // Initialize package data
            uniquePackageNames.forEach((pkgName) => {
                timeData.packages[pkgName] = {
                    count: 0,
                    totalRevenue: 0,
                    totalDiscounts: 0,
                    pricePoints: {},
                };
            });

            // Initialize selection data
            uniqueSelectionNames.forEach((selectionName: string) => {
                timeData.selections[selectionName] = {
                    count: 0,
                    totalRevenue: 0,
                    totalDiscounts: 0,
                    pricePoints: {},
                };
            });

            dataToAggregate.forEach((item) => {
                const saleDate = new Date(item.creationTime);
                const timezoneOffset = saleDate.getTimezoneOffset() * 60000;
                const adjustedSaleDate = new Date(saleDate.getTime() - timezoneOffset);

                if (adjustedSaleDate >= startDate && adjustedSaleDate < endDate) {
                    // Process package data
                    const pkgName = item.packageName;
                    const price = parseFloat(item.packageTotalPrice) || 0;
                    const originalPrice = parseFloat(item.packageSalesPrice) || 0;

                    if (typeof pkgName === 'string' && timeData.packages[pkgName]) {
                        // Always process price points data, even if not expanded
                        const pricePointKey = price.toFixed(2);
                        if (!timeData.packages[pkgName].pricePoints[pricePointKey]) {
                            timeData.packages[pkgName].pricePoints[pricePointKey] = {
                                count: 0,
                                totalRevenue: 0,
                                totalDiscounts: 0,
                            };
                        }
                        timeData.packages[pkgName].pricePoints[pricePointKey].count++;
                        timeData.packages[pkgName].pricePoints[pricePointKey].totalRevenue += price;
                        timeData.packages[pkgName].pricePoints[pricePointKey].totalDiscounts += (originalPrice - price);

                        // Update totals regardless of drill-down state
                        timeData.packages[pkgName].count++;
                        timeData.packages[pkgName].totalRevenue += price;
                        timeData.packages[pkgName].totalDiscounts += (originalPrice - price);
                    }

                    // Process selection data
                    if (item.selections && Array.isArray(item.selections)) {
                        item.selections.forEach(selection => {
                            const selectionName = selection.name;
                            const selectionPrice = parseFloat(selection.totalPrice) || 0;
                            const selectionOriginalPrice = parseFloat(selection.salesPrice) || 0;

                            if (typeof selectionName === 'string' && timeData.selections[selectionName]) {
                                // Always process price points data, even if not expanded
                                const pricePointKey = selectionPrice.toFixed(2);
                                if (!timeData.selections[selectionName].pricePoints[pricePointKey]) {
                                    timeData.selections[selectionName].pricePoints[pricePointKey] = {
                                        count: 0,
                                        totalRevenue: 0,
                                        totalDiscounts: 0,
                                    };
                                }
                                timeData.selections[selectionName].pricePoints[pricePointKey].count += selection.quantity;
                                timeData.selections[selectionName].pricePoints[pricePointKey].totalRevenue += selectionPrice;
                                timeData.selections[selectionName].pricePoints[pricePointKey].totalDiscounts += (selectionOriginalPrice - selectionPrice);

                                // Update totals regardless of drill-down state
                                timeData.selections[selectionName].count += selection.quantity;
                                timeData.selections[selectionName].totalRevenue += selectionPrice;
                                timeData.selections[selectionName].totalDiscounts += (selectionOriginalPrice - selectionPrice);
                            }
                        });
                    }
                }
            });

            return timeData;
        });
    }

    // This is run when the time window is changed
    onTimeWindowChange() {
        this.calculateTimeRanges();
        this.processData();
    }

    getUniquePackages(): string[] {
        if (!this.weeklyData || this.weeklyData.length === 0) {
            return [];
        }

        // Get all packages from the event
        const allPackages = this.allProducts || [];

        // Get packages that have data in the weekly data
        const packagesWithData = new Set<string>();
        this.weeklyData.forEach(week => {
            Object.keys(week.packages).forEach(pkgName => {
                packagesWithData.add(pkgName);
            });
        });

        // Combine both sets and sort alphabetically
        return Array.from(new Set([...allPackages, ...Array.from(packagesWithData)])).sort();
    }

    onColumnVisibilityChange() {
        this.processData();
    }

    private getTimeWindowLabel(): string {
        switch (this.timeWindow) {
            case 'hourly':
                return 'Hour';
            case 'daily':
                return 'Day';
            case 'weekly':
                return 'Week';
            case 'monthly':
                return 'Month';
            case 'yearly':
                return 'Year';
            default:
                return '';
        }
    }

    export() {
        this.exporting = true;

        // Add BOM for UTF-8 encoding (This allows different currency symbols to export properly)
        let csvContent = '\uFEFF';

        if (!this.splitTableExpanded) {
            // Original export logic for default view
            // First row will be the time periods
            let timeUnit = this.getTimeWindowLabel();

            // Create column headers based on enabled options
            let columnHeaders = [];
            if (this.showCount) columnHeaders.push('Quantity');
            if (this.showRevenue) columnHeaders.push('Sales');
            if (this.showDiscounts) columnHeaders.push('Discounts');
            const columnHeaderString = columnHeaders.join(' | ');

            const timePeriods = [`Product | ${timeUnit}${this.pricePointsExpanded ? ',Price Point' : ''}`];
            this.getFilteredWeeklyData().forEach((week) => {
                let timePeriod = '';
                switch (this.timeWindow) {
                    case 'hourly':
                        timePeriod = `${week.timeStart.toLocaleString()} - ${week.timeEnd.toLocaleTimeString()}`;
                        break;
                    case 'daily':
                        timePeriod = week.timeStart.toLocaleDateString();
                        break;
                    case 'weekly':
                        timePeriod = `${week.timeStart.toLocaleDateString()} - ${week.timeEnd.toLocaleDateString()}`;
                        break;
                    case 'monthly':
                        timePeriod = week.timeStart.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
                        break;
                    case 'yearly':
                        timePeriod = week.timeStart.getFullYear().toString();
                        break;
                }
                timePeriods.push(`"${timePeriod}${columnHeaderString ? `\n${columnHeaderString}` : ''}"`);
            });
            // Add Product Totals column
            timePeriods.push('"Product Totals"');
            csvContent += timePeriods.join(',') + '\n';

            // Get all display items (including price points and total rows)
            const displayItems = this.getDisplayItems();

            // For each display item, create a row with its data
            displayItems.forEach((item) => {
                const formatter = new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: this.event.settings.currencyCode,
                    minimumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                    maximumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                    currencyDisplay: 'symbol',
                });

                const row = [`"${item.isTotalRow ? item.name + ' Total' : item.name}"`];
                if (this.pricePointsExpanded) {
                    row.push(`"${item.isTotalRow || item.isPackagesTotal || item.isSelectionsTotal ? '' : formatter.format(item.pricePoint)}"`);
                }

                // Add data for each time period
                this.getFilteredWeeklyData().forEach((week) => {
                    let cellContent = '';
                    const value = this.getDataPoint(week, item, 'count');
                    const revenue = this.getDataPoint(week, item, 'revenue');
                    const discounts = this.getDataPoint(week, item, 'discounts');

                    if (this.showCount) cellContent += value;
                    if (this.showCount && (this.showRevenue || this.showDiscounts)) cellContent += ' | ';
                    if (this.showRevenue) {
                        const formatter = new Intl.NumberFormat('en-US', {
                            style: 'currency',
                            currency: this.event.settings.currencyCode,
                            minimumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                            maximumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                            currencyDisplay: 'symbol',
                        });
                        cellContent += formatter.format(revenue);
                    }
                    if (this.showRevenue && this.showDiscounts) cellContent += ' | ';
                    if (this.showDiscounts) {
                        const formatter = new Intl.NumberFormat('en-US', {
                            style: 'currency',
                            currency: this.event.settings.currencyCode,
                            minimumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                            maximumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                            currencyDisplay: 'symbol',
                        });
                        cellContent += formatter.format(discounts);
                    }

                    row.push(`"${cellContent}"`);
                });

                // Add Time Window Totals for this item
                const columnTotals = this.getColumnTotalsForItem(item);
                let totalsContent = '';
                if (this.showCount) totalsContent += columnTotals.count;
                if (this.showCount && (this.showRevenue || this.showDiscounts)) totalsContent += ' | ';
                if (this.showRevenue) {
                    const formatter = new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: this.event.settings.currencyCode,
                        minimumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                        maximumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                        currencyDisplay: 'symbol',
                    });
                    totalsContent += formatter.format(columnTotals.revenue);
                }
                if (this.showRevenue && this.showDiscounts) totalsContent += ' | ';
                if (this.showDiscounts) {
                    const formatter = new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: this.event.settings.currencyCode,
                        minimumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                        maximumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                        currencyDisplay: 'symbol',
                    });
                    totalsContent += formatter.format(columnTotals.discounts);
                }
                row.push(`"${totalsContent}"`);

                csvContent += row.join(',') + '\n';
            });

            // Add Time Window Totals row
            const timeWindowTotalsRow = [`"${this.timeWindow.charAt(0).toUpperCase() + this.timeWindow.slice(1)} Totals"`];
            if (this.pricePointsExpanded) {
                timeWindowTotalsRow.push(''); // Add empty cell for Price Point column
            }
            this.getFilteredWeeklyData().forEach((week) => {
                const rowTotals = this.getRowTotals(week);
                let cellContent = '';

                if (this.showCount) cellContent += rowTotals.count;
                if (this.showCount && (this.showRevenue || this.showDiscounts)) cellContent += ' | ';
                if (this.showRevenue) {
                    const formatter = new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: this.event.settings.currencyCode,
                        minimumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                        maximumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                        currencyDisplay: 'symbol',
                    });
                    cellContent += formatter.format(rowTotals.revenue);
                }
                if (this.showRevenue && this.showDiscounts) cellContent += ' | ';
                if (this.showDiscounts) {
                    const formatter = new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: this.event.settings.currencyCode,
                        minimumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                        maximumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                        currencyDisplay: 'symbol',
                    });
                    cellContent += formatter.format(rowTotals.discounts);
                }
                timeWindowTotalsRow.push(`"${cellContent}"`);
            });

            // Add grand totals to the last cell
            const grandTotals = this.getGrandTotals();
            let grandTotalsContent = '';
            if (this.showCount) grandTotalsContent += grandTotals.count;
            if (this.showCount && (this.showRevenue || this.showDiscounts)) grandTotalsContent += ' | ';
            if (this.showRevenue) {
                const formatter = new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: this.event.settings.currencyCode,
                    minimumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                    maximumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                    currencyDisplay: 'symbol',
                });
                grandTotalsContent += formatter.format(grandTotals.revenue);
            }
            if (this.showRevenue && this.showDiscounts) grandTotalsContent += ' | ';
            if (this.showDiscounts) {
                const formatter = new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: this.event.settings.currencyCode,
                    minimumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                    maximumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                    currencyDisplay: 'symbol',
                });
                grandTotalsContent += formatter.format(grandTotals.discounts);
            }
            timeWindowTotalsRow.push(`"${grandTotalsContent}"`);

            csvContent += timeWindowTotalsRow.join(',') + '\n';
        } else {
            // Export logic for split table view
            const visibleTables = this.getVisibleTables();

            visibleTables.forEach((tableType, index) => {
                // Add table title
                csvContent += `"${this.getTableTitle(tableType)}"\n`;

                // Get time window label
                let timeUnit = this.getTimeWindowLabel();

                // Add time periods header
                const timePeriods = [`Product | ${timeUnit}${this.pricePointsExpanded ? ',Price Point' : ''}`];
                this.getFilteredWeeklyData().forEach((week) => {
                    let timePeriod = '';
                    switch (this.timeWindow) {
                        case 'hourly':
                            timePeriod = `${week.timeStart.toLocaleString()} - ${week.timeEnd.toLocaleTimeString()}`;
                            break;
                        case 'daily':
                            timePeriod = week.timeStart.toLocaleDateString();
                            break;
                        case 'weekly':
                            timePeriod = `${week.timeStart.toLocaleDateString()} - ${week.timeEnd.toLocaleDateString()}`;
                            break;
                        case 'monthly':
                            timePeriod = week.timeStart.toLocaleDateString(undefined, {
                                month: 'short',
                                year: 'numeric',
                            });
                            break;
                        case 'yearly':
                            timePeriod = week.timeStart.getFullYear().toString();
                            break;
                    }
                    timePeriods.push(`"${timePeriod}"`);
                });
                timePeriods.push('"Product Totals"');
                csvContent += timePeriods.join(',') + '\n';

                // Get all display items (including price points and total rows)
                const displayItems = this.getDisplayItems();

                // Add package data
                displayItems.forEach((item) => {
                    const formatter = new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: this.event.settings.currencyCode,
                        minimumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                        maximumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                        currencyDisplay: 'symbol',
                    });

                    const row = [`"${item.isTotalRow ? item.name + ' Total' : item.name}"`];
                    if (this.pricePointsExpanded) {
                        row.push(`"${item.isTotalRow || item.isPackagesTotal || item.isSelectionsTotal ? '' : formatter.format(item.pricePoint)}"`);
                    }

                    // Add data for each time period
                    this.getFilteredWeeklyData().forEach((week) => {
                        const value = this.getDataPoint(week, item, tableType);
                        if (tableType === 'count') {
                            row.push(`"${value}"`);
                        } else {
                            row.push(`"${formatter.format(value)}"`);
                        }
                    });

                    // Add package totals
                    const total = this.getColumnTotalsForItem(item)[tableType];
                    if (tableType === 'count') {
                        row.push(`"${total}"`);
                    } else {
                        row.push(`"${formatter.format(total)}"`);
                    }

                    csvContent += row.join(',') + '\n';
                });

                // Add row totals
                const totalsRow = [`"${this.timeWindow.charAt(0).toUpperCase() + this.timeWindow.slice(1)} Totals"`];
                if (this.pricePointsExpanded) {
                    totalsRow.push(''); // Add empty cell for Price Point column
                }
                this.getFilteredWeeklyData().forEach((week) => {
                    const total = this.getTableRowTotals(week, tableType);
                    if (tableType === 'count') {
                        totalsRow.push(`"${total}"`);
                    } else {
                        const formatter = new Intl.NumberFormat('en-US', {
                            style: 'currency',
                            currency: this.event.settings.currencyCode,
                            minimumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                            maximumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                            currencyDisplay: 'symbol',
                        });
                        totalsRow.push(`"${formatter.format(total)}"`);
                    }
                });

                // Add grand total
                const grandTotal = this.getTableTotals(tableType);
                if (tableType === 'count') {
                    totalsRow.push(`"${grandTotal}"`);
                } else {
                    const formatter = new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: this.event.settings.currencyCode,
                        minimumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                        maximumFractionDigits: this.event.settings.currencyCode === 'USD' ? 2 : 0,
                        currencyDisplay: 'symbol',
                    });
                    totalsRow.push(`"${formatter.format(grandTotal)}"`);
                }

                csvContent += totalsRow.join(',') + '\n';

                // Add blank row between tables (except after the last table)
                if (index < visibleTables.length - 1) {
                    csvContent += '\n';
                }
            });
        }

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', this.fileName);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        this.exporting = false;
    }

    applyFilter() {
        // Instead of reloading data, just process the existing data with the new filter
        this.processData();
    }

    resetFilters() {
        this.dateRange = this.defaultDateRange;
        this.timeWindow = this.defaultTimeWindow;
        this.showCount = this.defaultShowCount;
        this.showRevenue = this.defaultShowRevenue;
        this.showDiscounts = this.defaultShowDiscounts;
        this.status = this.defaultStatus;
        this.hideEmptyColumns = this.defaultHideEmptyColumns;
        this.selectedDefinition = '';
        this.saveAs = '';

        // Trigger change events
        this.onDateRangeChange();
        this.onTimeWindowChange();
        this.onColumnVisibilityChange();
        this.applyFilter();
    }

    // This is used to get the totals for each row
    getRowTotals(week: any): { count: number; revenue: number; discounts: number } {
        let count = 0;
        let revenue = 0;
        let discounts = 0;

        if (week && week.packages) {
            this.getDisplayItems().forEach(item => {
                // Skip total rows, packages total row, and selections total row when calculating totals
                if (!item.isTotalRow && !item.isPackagesTotal && !item.isSelectionsTotal) {
                    count += this.getDataPoint(week, item, 'count');
                    revenue += this.getDataPoint(week, item, 'revenue');
                    discounts += this.getDataPoint(week, item, 'discounts');
                }
            });
        }
        return { count, revenue, discounts };
    }

    // This is used to get the totals for each column
    getColumnTotals(pkgOrItem: any): { count: number; revenue: number; discounts: number } {
        // This function might need to be re-evaluated or is superseded by getColumnTotalsForItem
        // For now, let's assume it's for the non-expanded view based on original logic
        if (this.pricePointsExpanded) {
            // This case should be handled by getColumnTotalsForItem
            // console.warn("getColumnTotals called in pricePointsExpanded mode. Use getColumnTotalsForItem.");
            return { count: 0, revenue: 0, discounts: 0}; // Or implement if there's a specific need
        }

        let count = 0;
        let revenue = 0;
        let discounts = 0;
        const pkgName = typeof pkgOrItem === 'string' ? pkgOrItem : pkgOrItem.name;

        this.getFilteredWeeklyData().forEach(week => {
            if (week.packages[pkgName]) {
                count += week.packages[pkgName].count || 0;
                revenue += week.packages[pkgName].totalRevenue || 0;
                discounts += week.packages[pkgName].totalDiscounts || 0;
            }
        });
        return { count, revenue, discounts };
    }

    // This is used to get the totals for the grand total cell
    getGrandTotals(): { count: number; revenue: number; discounts: number } {
        let count = 0;
        let revenue = 0;
        let discounts = 0;
        this.getFilteredWeeklyData().forEach((week) => {
            const totals = this.getRowTotals(week);
            count += totals.count;
            revenue += totals.revenue;
            discounts += totals.discounts;
        });
        return { count, revenue, discounts };
    }

    // Start of Saving/Loading
    private loadDefinitions() {
        const definitions = localStorage.getItem(`showAnalysisDefinitions_${this.event.id}`);
        if (definitions) {
            this.definitions = JSON.parse(definitions);
        }
    }

    private saveDefinitions() {
        localStorage.setItem(`showAnalysisDefinitions_${this.event.id}`, JSON.stringify(this.definitions));
    }

    // Saving a table configuration
    saveDefinition(name: string) {
        const config = {
            dateRange: this.dateRange.map((date) => date.toISOString()), // Convert dates to ISO strings
            timeWindow: this.timeWindow,
            showCount: this.showCount,
            showRevenue: this.showRevenue,
            showDiscounts: this.showDiscounts,
            status: this.status, // Save the raw status value
            hideEmptyColumns: this.hideEmptyColumns,
            splitTableExpanded: this.splitTableExpanded, // Save the split table state
            pricePointsExpanded: this.pricePointsExpanded // Save the price points expanded state
        };

        localStorage.setItem('showAnalysisConfig-' + name, JSON.stringify(config));
        this.notify.success('Saved ' + name);
        this.definitions.push(name);
        this.saveDefinitions();
        this.selectedDefinition = name;
        this.saveAs = '';
    }

    // Loading a saved table configuration
    loadDefinition(name?: string) {
        if (name) {
            const storedValue = JSON.parse(localStorage.getItem('showAnalysisConfig-' + name));
            if (storedValue) {
                // Convert ISO strings back to Date objects
                this.dateRange = storedValue.dateRange.map((dateStr) => new Date(dateStr));

                this.timeWindow = storedValue.timeWindow;
                this.showCount = storedValue.showCount;
                this.showRevenue = storedValue.showRevenue;
                this.showDiscounts = storedValue.showDiscounts;
                this.hideEmptyColumns = storedValue.hideEmptyColumns || false;
                this.splitTableExpanded = storedValue.splitTableExpanded || false; // Load the split table state
                this.pricePointsExpanded = storedValue.pricePointsExpanded || false; // Load the price points expanded state

                // Set status directly from stored value
                setTimeout(() => {
                    this.status = storedValue.status;
                    this.applyFilter();
                });

                // Apply the loaded configuration
                this.onDateRangeChange();
                this.onTimeWindowChange();
                this.onColumnVisibilityChange();
            }
        } else {
            // Load default values
            this.dateRange = [...this.defaultDateRange];
            this.timeWindow = this.defaultTimeWindow;
            this.showCount = this.defaultShowCount;
            this.showRevenue = this.defaultShowRevenue;
            this.showDiscounts = this.defaultShowDiscounts;
            this.status = this.defaultStatus;
            this.hideEmptyColumns = this.defaultHideEmptyColumns;
            this.splitTableExpanded = false; // Reset split table state to default
            this.pricePointsExpanded = false; // Reset price points expanded state to default

            // Apply the default configuration
            this.onDateRangeChange();
            this.onTimeWindowChange();
            this.onColumnVisibilityChange();
            this.applyFilter();
        }
        this.selectedDefinition = name || '';
    }

    deleteDefinition(name: string) {
        this.message.confirm('Delete ' + name, '', (result) => {
            if (result) {
                localStorage.removeItem('showAnalysisConfig-' + name);
                _.pull(this.definitions, name);
                this.saveDefinitions();
                this.selectedDefinition = '';
                this.loadDefinition(); // Load default values
            }
        });
    }

    // Add a method to handle status changes
    onStatusChange(newStatus: RegistrantStatus) {
        this.status = newStatus;
        this.applyFilter();
    }

    getVisibleTables(): ('count' | 'revenue' | 'discounts')[] {
        const tables: ('count' | 'revenue' | 'discounts')[] = [];
        if (this.showCount) tables.push('count');
        if (this.showRevenue) tables.push('revenue');
        if (this.showDiscounts) tables.push('discounts');
        return tables;
    }

    getTableTitle(type: 'count' | 'revenue' | 'discounts'): string {
        switch (type) {
            case 'count':
                return this.l('Quantity');
            case 'revenue':
                return this.l('Sales');
            case 'discounts':
                return this.l('Discounts');
            default:
                return '';
        }
    }

    getTableData(week: any, pkgOrItem: any, type: 'count' | 'revenue' | 'discounts'): any {
        //This will now use getDataPoint
        const item = typeof pkgOrItem === 'string' ? { name: pkgOrItem } : pkgOrItem;
        return this.getDataPoint(week, item, type);
    }

    getTableTotals(type: 'count' | 'revenue' | 'discounts'): number {
        let total = 0;
        this.getFilteredWeeklyData().forEach(week => {
            total += this.getTableRowTotals(week, type);
        });
        return total;
    }

    getTableColumnTotals(pkgOrItem: any, type: 'count' | 'revenue' | 'discounts'): number {
        //This will now use getColumnTotalsForItem
        const item = typeof pkgOrItem === 'string' ? { name: pkgOrItem } : pkgOrItem;
        const totals = this.getColumnTotalsForItem(item);
        switch (type) {
            case 'count': return totals.count;
            case 'revenue': return totals.revenue;
            case 'discounts': return totals.discounts;
            default: return 0;
        }
    }

    getTableRowTotals(week: any, type: 'count' | 'revenue' | 'discounts'): number {
        const totals = this.getRowTotals(week);
         switch (type) {
            case 'count': return totals.count;
            case 'revenue': return totals.revenue;
            case 'discounts': return totals.discounts;
            default: return 0;
        }
    }

    isEmptyColumn(week: TimeData): boolean {
        if (!week || !week.packages) {
            return true;
        }

        // Check if any package has non-zero values.
        for (const pkg of Object.values(week.packages)) {
            if (this.pricePointsExpanded) {
                // When drill down is active, check price points.
                if (pkg.pricePoints) {
                    for (const pricePoint of Object.values(pkg.pricePoints)) {
                        if (this.showCount && pricePoint.count > 0) {
                            return false;
                        }
                        if (this.showRevenue && pricePoint.totalRevenue > 0) {
                            return false;
                        }
                        if (this.showDiscounts && pricePoint.totalDiscounts > 0) {
                            return false;
                        }
                    }
                }
            } else {
                // Original logic for non-drill down mode.
                if (this.showCount && pkg.count > 0) {
                    return false;
                }
                if (this.showRevenue && pkg.totalRevenue > 0) {
                    return false;
                }
                if (this.showDiscounts && pkg.totalDiscounts > 0) {
                    return false;
                }
            }
        }
        return true;
    }

    getFilteredWeeklyData(): TimeData[] {
        const currentState = this.getFilterState();
        if (currentState === this._lastFilterState && this._filteredWeeklyDataCache.length > 0) {
            return this._filteredWeeklyDataCache;
        }

        this._lastFilterState = currentState;
        if (!this.hideEmptyColumns) {
            this._filteredWeeklyDataCache = this.weeklyData;
            return this.weeklyData;
        }
        this._filteredWeeklyDataCache = this.weeklyData.filter(week => !this.isEmptyColumn(week));
        return this._filteredWeeklyDataCache;
    }

    getDisplayItems(): { name: string; pricePoint?: number; isTotalRow?: boolean; isSelection?: boolean; isPackagesTotal?: boolean; isSelectionsTotal?: boolean }[] {
        const currentState = this.getFilterState();
        if (currentState === this._lastFilterState && this._displayItemsCache.length > 0) {
            return this._displayItemsCache;
        }

        const displayItems: { name: string; pricePoint?: number; isTotalRow?: boolean; isSelection?: boolean; isPackagesTotal?: boolean; isSelectionsTotal?: boolean }[] = [];
        const uniquePackages = this.getUniquePackages();

        uniquePackages.forEach((pkgName) => {
            if (this.pricePointsExpanded) {
                // Get all price points for this package.
                const pricePoints = new Set<number>();
                this.getFilteredWeeklyData().forEach(week => {
                    if (week.packages && typeof week.packages === 'object' && week.packages[pkgName] && week.packages[pkgName].pricePoints) {
                        const packageData = week.packages[pkgName];
                        if (typeof packageData === 'object' && packageData !== null && typeof packageData.pricePoints === 'object' && packageData.pricePoints !== null) {
                            Object.keys(packageData.pricePoints).forEach(pricePoint => {
                                const parsedPrice = parseFloat(pricePoint);
                                if (!isNaN(parsedPrice)) {
                                    pricePoints.add(parsedPrice);
                                }
                            });
                        }
                    }
                });

                // Add a row for each price point.
                Array.from(pricePoints).sort().forEach(pricePoint => {
                    displayItems.push({
                        name: pkgName,
                        pricePoint: pricePoint,
                        isTotalRow: false
                    });
                });

                // Add a total row for the package.
                displayItems.push({
                    name: pkgName,
                    pricePoint: null,
                    isTotalRow: true
                });
            } else {
                displayItems.push({ name: pkgName });
            }
        });

        // Add Packages Total row after all packages but before selections
        if (uniquePackages.length > 0) {
            displayItems.push({
                name: 'Packages Totals',
                pricePoint: null,
                isTotalRow: false,
                isSelection: false,
                isPackagesTotal: true
            });
        }

        // Get all selections from the event, even if they have no sales.
        const allSelections = this.allSelections || [];
        
        // Get selections that have sales data.
        const selectionsWithData = _.uniq(
            this.getFilteredWeeklyData().reduce((acc, week) => {
                if (week.selections && typeof week.selections === 'object') {
                    return [...acc, ...Object.keys(week.selections)];
                }
                return acc;
            }, [] as string[])
        );

        // Combine both sets while maintaining original order.
        const uniqueSelections = Array.from(new Set([...allSelections, ...selectionsWithData])).sort();

        uniqueSelections.forEach((selectionName) => {
            if (this.pricePointsExpanded) {
                // Get all price points for this selection.
                const pricePoints = new Set<number>();
                this.getFilteredWeeklyData().forEach(week => {
                    if (week.selections && typeof week.selections === 'object' && week.selections[selectionName] && week.selections[selectionName].pricePoints) {
                        const selectionData = week.selections[selectionName];
                        if (typeof selectionData === 'object' && selectionData !== null && typeof selectionData.pricePoints === 'object' && selectionData.pricePoints !== null) {
                            Object.keys(selectionData.pricePoints).forEach(pricePoint => {
                                const parsedPrice = parseFloat(pricePoint);
                                if (!isNaN(parsedPrice)) {
                                    pricePoints.add(parsedPrice);
                                }
                            });
                        }
                    }
                });

                // Add a row for each price point.
                Array.from(pricePoints).sort().forEach(pricePoint => {
                    displayItems.push({
                        name: selectionName,
                        pricePoint: pricePoint,
                        isTotalRow: false,
                        isSelection: true
                    });
                });

                // Add a total row for the selection.
                displayItems.push({
                    name: selectionName,
                    pricePoint: null,
                    isTotalRow: true,
                    isSelection: true
                });
            } else {
                displayItems.push({ 
                    name: selectionName,
                    isSelection: true
                });
            }
        });

        // Add Selections Total row after all selections
        if (uniqueSelections.length > 0) {
            displayItems.push({
                name: 'Selections Totals',
                pricePoint: null,
                isTotalRow: false,
                isSelection: false,
                isPackagesTotal: false,
                isSelectionsTotal: true
            });
        }

        this._displayItemsCache = displayItems;
        return displayItems;
    }

    // New method to calculate totals for all packages
    getPackagesTotal(week: TimeData, dataType: 'count' | 'revenue' | 'discounts'): number {
        if (!week || !week.packages) {
            return 0;
        }

        let total = 0;
        Object.values(week.packages).forEach((pkgData) => {
            if (this.pricePointsExpanded) {
                // When drill down is active, sum up all price points for all packages
                if (pkgData.pricePoints && typeof pkgData.pricePoints === 'object') {
                    Object.values(pkgData.pricePoints).forEach((pricePointData) => {
                        if (typeof pricePointData === 'object' && pricePointData !== null) {
                            switch (dataType) {
                                case 'count':
                                    total += typeof pricePointData.count === 'number' ? pricePointData.count : 0;
                                    break;
                                case 'revenue':
                                    total += typeof pricePointData.totalRevenue === 'number' ? pricePointData.totalRevenue : 0;
                                    break;
                                case 'discounts':
                                    total += typeof pricePointData.totalDiscounts === 'number' ? pricePointData.totalDiscounts : 0;
                                    break;
                            }
                        }
                    });
                }
            } else {
                // When drill down is not active, use the package totals
                switch (dataType) {
                    case 'count':
                        total += typeof pkgData.count === 'number' ? pkgData.count : 0;
                        break;
                    case 'revenue':
                        total += typeof pkgData.totalRevenue === 'number' ? pkgData.totalRevenue : 0;
                        break;
                    case 'discounts':
                        total += typeof pkgData.totalDiscounts === 'number' ? pkgData.totalDiscounts : 0;
                        break;
                }
            }
        });

        return total;
    }

    // New method to calculate totals for all selections
    getSelectionsTotal(week: TimeData, dataType: 'count' | 'revenue' | 'discounts'): number {
        if (!week || !week.selections) {
            return 0;
        }

        let total = 0;
        Object.values(week.selections).forEach((selectionData) => {
            if (this.pricePointsExpanded) {
                // When drill down is active, sum up all price points for all selections
                if (selectionData.pricePoints && typeof selectionData.pricePoints === 'object') {
                    Object.values(selectionData.pricePoints).forEach((pricePointData) => {
                        if (typeof pricePointData === 'object' && pricePointData !== null) {
                            switch (dataType) {
                                case 'count':
                                    total += typeof pricePointData.count === 'number' ? pricePointData.count : 0;
                                    break;
                                case 'revenue':
                                    total += typeof pricePointData.totalRevenue === 'number' ? pricePointData.totalRevenue : 0;
                                    break;
                                case 'discounts':
                                    total += typeof pricePointData.totalDiscounts === 'number' ? pricePointData.totalDiscounts : 0;
                                    break;
                            }
                        }
                    });
                }
            } else {
                // When drill down is not active, use the selection totals
                switch (dataType) {
                    case 'count':
                        total += typeof selectionData.count === 'number' ? selectionData.count : 0;
                        break;
                    case 'revenue':
                        total += typeof selectionData.totalRevenue === 'number' ? selectionData.totalRevenue : 0;
                        break;
                    case 'discounts':
                        total += typeof selectionData.totalDiscounts === 'number' ? selectionData.totalDiscounts : 0;
                        break;
                }
            }
        });

        return total;
    }

    getDataPoint(week: TimeData, item: { name: string; pricePoint?: number; isTotalRow?: boolean; isSelection?: boolean; isPackagesTotal?: boolean; isSelectionsTotal?: boolean }, dataType: 'count' | 'revenue' | 'discounts'): number {
        if (!week || !item) {
            return 0;
        }

        // Handle Packages Total row
        if (item.isPackagesTotal) {
            return this.getPackagesTotal(week, dataType);
        }

        // Handle Selections Total row
        if (item.isSelectionsTotal) {
            return this.getSelectionsTotal(week, dataType);
        }

        const isSelection = item.isSelection;
        const data = isSelection ? week.selections : week.packages;
        
        if (!data || typeof data !== 'object' || !data[item.name]) {
            return 0;
        }

        const itemData = data[item.name];

        if (item.isTotalRow) {
            // For total rows, sum up all price points for this item.
            let total = 0;
            if (itemData.pricePoints && typeof itemData.pricePoints === 'object') {
                Object.values(itemData.pricePoints).forEach((pricePointData) => {
                    if (typeof pricePointData === 'object' && pricePointData !== null) {
                        switch (dataType) {
                            case 'count':
                                total += typeof pricePointData.count === 'number' ? pricePointData.count : 0;
                                break;
                            case 'revenue':
                                total += typeof pricePointData.totalRevenue === 'number' ? pricePointData.totalRevenue : 0;
                                break;
                            case 'discounts':
                                total += typeof pricePointData.totalDiscounts === 'number' ? pricePointData.totalDiscounts : 0;
                                break;
                        }
                    }
                });
            }
            return total;
        }

        if (this.pricePointsExpanded) {
            if (item.pricePoint === undefined || !itemData.pricePoints || typeof itemData.pricePoints !== 'object') {
                return 0;
            }

            const pricePointKey = item.pricePoint.toFixed(2);
            if (!itemData.pricePoints[pricePointKey]) {
                return 0;
            }

            const pricePointData = itemData.pricePoints[pricePointKey];
            if (typeof pricePointData !== 'object' || pricePointData === null) {
                return 0;
            }

            switch (dataType) {
                case 'count':
                    return typeof pricePointData.count === 'number' ? pricePointData.count : 0;
                case 'revenue':
                    return typeof pricePointData.totalRevenue === 'number' ? pricePointData.totalRevenue : 0;
                case 'discounts':
                    return typeof pricePointData.totalDiscounts === 'number' ? pricePointData.totalDiscounts : 0;
                default:
                    return 0;
            }
        } else {
            switch (dataType) {
                case 'count':
                    return typeof itemData.count === 'number' ? itemData.count : 0;
                case 'revenue':
                    return typeof itemData.totalRevenue === 'number' ? itemData.totalRevenue : 0;
                case 'discounts':
                    return typeof itemData.totalDiscounts === 'number' ? itemData.totalDiscounts : 0;
                default:
                    return 0;
            }
        }
    }

    getColumnTotalsForItem(item: any): { count: number; revenue: number; discounts: number } {
        let count = 0;
        let revenue = 0;
        let discounts = 0;

        this.getFilteredWeeklyData().forEach(week => {
            count += this.getDataPoint(week, item, 'count');
            revenue += this.getDataPoint(week, item, 'revenue');
            discounts += this.getDataPoint(week, item, 'discounts');
        });

        return { count, revenue, discounts };
    }

    // New method for drill down toggle.
    onDrillDownToggle(): void {
        // Clear the caches when drill-down state changes
        this._displayItemsCache = [];
        this._filteredWeeklyDataCache = [];
        this._lastFilterState = '';
        
        // Force change detection
        this._cdr.markForCheck();
        
        // Reprocess data with new drill-down state
        this.processData();
    }

    // Helper for split table view.
    getSplitTableDataPoint(week: any, item: any, tableType: 'count' | 'revenue' | 'discounts'): number {
        return this.getDataPoint(week, item, tableType);
    }

    getSplitTableColumnTotalsForItem(item: any, tableType: 'count' | 'revenue' | 'discounts'): number {
        const totals = this.getColumnTotalsForItem(item);
        switch (tableType) {
            case 'count':
                return totals.count;
            case 'revenue':
                return totals.revenue;
            case 'discounts':
                return totals.discounts;
            default:
                return 0;
        }
    }

    getPackageGroupIndex(item: any): number {
        if (!this.pricePointsExpanded) return 0;
        
        const items = this.getDisplayItems();
        const uniquePackages = Array.from(new Set(items.map(row => row.name)));
        const packageIndex = uniquePackages.indexOf(item.name);
        return packageIndex;
    }

    getTotalsRowBackgroundColor(): string {
        const items = this.getDisplayItems();
        if (items.length === 0) return '#ffffff';

        const lastItem = items[items.length - 1];
        if (this.pricePointsExpanded) {
            return this.getPackageGroupIndex(lastItem) % 2 === 0 ? '#f7f8fa' : '#ffffff';
        } else {
            return (items.length - 1) % 2 === 0 ? '#f7f8fa' : '#ffffff';
        }
    }

    private getFilterState(): string {
        return JSON.stringify({
            dateRange: this.dateRange,
            timeWindow: this.timeWindow,
            showCount: this.showCount,
            showRevenue: this.showRevenue,
            showDiscounts: this.showDiscounts,
            status: this.status,
            hideEmptyColumns: this.hideEmptyColumns,
            splitTableExpanded: this.splitTableExpanded,
            pricePointsExpanded: this.pricePointsExpanded
        });
    }

    trackByWeek(index: number, week: TimeData): string {
        return week.timeStart.toISOString();
    }

    trackByItem(index: number, item: { name: string; pricePoint?: number; isTotalRow?: boolean; isSelection?: boolean; isPackagesTotal?: boolean; isSelectionsTotal?: boolean }): string {
        return `${item.name}-${item.pricePoint}-${item.isTotalRow}-${item.isSelection}-${item.isPackagesTotal}-${item.isSelectionsTotal}`;
    }

    trackByTableType(index: number, type: 'count' | 'revenue' | 'discounts'): string {
        return type;
    }

    getTimeWindowFormat(): string {
        switch (this.timeWindow) {
            case 'hourly':
                return 'MMM d, y h:mm a';
            case 'daily':
                return 'MMM d, y';
            case 'weekly':
                return 'MMM d';
            case 'monthly':
                return 'MMM y';
            case 'yearly':
                return 'y';
            default:
                return 'MMM d, y';
        }
    }
}
