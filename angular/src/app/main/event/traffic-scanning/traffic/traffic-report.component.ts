import { Component, OnInit, Injector, ViewChild, AfterViewInit } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ZoneServiceProxy, LeadRetrievalScan, ZoneDefinitionDto, ZoneDto, EnumZoneType } from '@shared/service-proxies/service-proxies';
import { FormGroup, FormBuilder } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { WjFlexGrid } from '@grapecity/wijmo.angular2.grid';
import { WjFlexGridFilter } from '@grapecity/wijmo.angular2.grid.filter';
import { FlexGridXlsxConverter } from '@grapecity/wijmo.grid.xlsx';
import * as wjCore from '@grapecity/wijmo';
import { CellType } from '@grapecity/wijmo.grid';
import * as moment from 'moment';
import { DateTime } from 'luxon';
import { appModuleAnimation } from '@shared/animations/routerTransition';

@Component({
    selector: 'app-traffic-report',
    templateUrl: './traffic-report.component.html',
    styleUrls: ['./traffic-report.component.css'],
    animations: [appModuleAnimation()]
})
export class TrafficReportComponent extends AppComponentBase implements OnInit, AfterViewInit {
    @ViewChild('flexGrid', { static: false }) flexGrid: WjFlexGrid;
    @ViewChild('filter', { static: false }) filter: WjFlexGridFilter;

    form: FormGroup;
    data: LeadRetrievalScan[] = [];
    loading = false;
    zoneDefinition: ZoneDefinitionDto;
    zones: ZoneDto[] = [];

    // Add DataType enum
    DataType = wjCore.DataType;

    get isDarkMode(): boolean {
        return this.appSession.theme.baseSettings.layout.darkMode;
    }

    constructor(
        injector: Injector,
        private _zoneService: ZoneServiceProxy,
        private _formBuilder: FormBuilder
    ) {
        super(injector);
        this.form = this._formBuilder.group({
            start: [null],
            end: [null],
            zoneName: [''],
            zoneId: [undefined],
            denies: [true],
            grants: [true]
        });
    }

    ngOnInit() {
        this.loadZones();
    }

    ngAfterViewInit() {
        // Subscribe to zone changes after view is initialized
        this.form.get('zoneName').valueChanges.subscribe((zoneName) => {
            if (zoneName) {
                // Find the selected zone and update zoneId
                const selectedZone = this.zones.find(z => z.name === zoneName);
                if (selectedZone) {
                    this.form.patchValue({ zoneId: selectedZone.id }, { emitEvent: false });
                }
            } else {
                // Remove zoneId from form when no zone selected
                const formValue = { ...this.form.value };
                delete formValue.zoneId;
                this.form.patchValue(formValue, { emitEvent: false });
            }
            setTimeout(() => {
                this.applyZoneFilter(zoneName);
            });
        });
    }

    applyZoneFilter(zoneName: string) {
        if (!this.filter || !this.flexGrid || !this.data.length) {
            return;
        }

        // Clear existing filters
        this.filter.clear();
            
        if (zoneName) {
            const zoneColumn = this.flexGrid.getColumn('scanInfo.zone.name');
            if (zoneColumn) {
                this.flexGrid.collectionView.filter = (item: any) => {
                    return item && item.scanInfo && item.scanInfo.zone && item.scanInfo.zone.name === zoneName;
                };
                this.notifyGridDataChanged();
            }
        } else {
            this.flexGrid.collectionView.filter = null;
            this.notifyGridDataChanged();
        }
    }

    loadZones() {
        this._zoneService.getEventZones(this.event.id.toString())
            .subscribe((result) => {
                this.zoneDefinition = result;
                if (this.zoneDefinition && this.zoneDefinition.zones) {
                    // Filter to only include traffic zones
                    this.zones = this.zoneDefinition.zones.filter(z => z.zoneType === EnumZoneType.Traffic);
                }
            });
    }

    notifyGridDataChanged(): void {
        if (this.flexGrid) {
            this.flexGrid.invalidate();
            this.flexGrid.refresh(true);
        }
    }

    refresh() {
        this.loading = true;
        const formValue = this.form.value;

        const start = formValue.start ? DateTime.fromJSDate(moment(formValue.start).toDate()) : undefined;
        const end = formValue.end ? DateTime.fromJSDate(moment(formValue.end).toDate()) : undefined;

        // Clear any existing filters before fetching new data
        if (this.filter) {
            this.filter.clear();
        }

        this._zoneService.getZoneTrafficAnalyticsData(
            this.event.id.toString(),
            start,
            end,
            formValue.zoneName,
            formValue.denies,
            formValue.grants,
            formValue.zoneId,
            undefined
        )
        .pipe(
            finalize(() => {
                this.loading = false;
            })
        )
        .subscribe((result) => {
            this.data = result;
            this.notifyGridDataChanged();
            
            // Reapply zone filter if one is selected
            if (formValue.zoneName) {
                setTimeout(() => {
                    this.applyZoneFilter(formValue.zoneName);
                });
            }
        });
    }

    export() {
        if (this.flexGrid) {
            // Convert the data to a new array with formatted dates
            const exportData = this.data.map(item => {
                if (!item) return item;

                const newItem = Object.assign({}, item);
                if (newItem.scanInfo) {
                    newItem.scanInfo = Object.assign({}, newItem.scanInfo);
                    (newItem.scanInfo as any).formattedScanDateTime = newItem.scanInfo.scanDateTime ? 
                        moment(newItem.scanInfo.scanDateTime).format('MM/DD/YYYY HH:mm:ss') : '';
                }
                return newItem;
            });

            // Temporarily set the grid's itemsSource to the formatted data
            const originalData = this.flexGrid.itemsSource;
            this.flexGrid.itemsSource = exportData;

            // Update column binding temporarily
            const dateCol = this.flexGrid.getColumn('scanInfo.scanDateTime');
            if (dateCol) {
                const originalBinding = dateCol.binding;
                dateCol.binding = 'scanInfo.formattedScanDateTime';

                FlexGridXlsxConverter.saveAsync(this.flexGrid, {
                    includeColumnHeaders: true,
                    includeCellStyles: false
                }, 'Traffic Report.xlsx');

                // Restore original binding
                dateCol.binding = originalBinding;
            } else {
                FlexGridXlsxConverter.saveAsync(this.flexGrid, {
                    includeColumnHeaders: true,
                    includeCellStyles: false
                }, 'Traffic Report.xlsx');
            }

            // Restore the original data
            this.flexGrid.itemsSource = originalData;
        }
    }
} 