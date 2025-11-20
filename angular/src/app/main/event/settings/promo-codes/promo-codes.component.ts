import { Component, OnInit, Injector, ViewChild, Input } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { EventServiceProxy, ProductPromoCodeDiscountListDto, PromoCodesEditDto, ProductPromoCodeDiscountEditDto, ProductDiscountType, PromoCodesListDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import * as wjcGrid from '@grapecity/wijmo.grid';
import { DataMap } from '@grapecity/wijmo.grid';
import { FlexGridXlsxConverter } from '@grapecity/wijmo.grid.xlsx';

import * as moment from 'moment';
import { DateTime } from 'luxon';
import * as _ from 'lodash';
import { finalize, tap } from 'rxjs/operators';

@Component({
    selector: 'app-promo-codes',
    templateUrl: './promo-codes.component.html',
    styleUrls: ['./promo-codes.component.css'],
    animations: [appModuleAnimation()],
})
export class PromoCodesComponent extends AppComponentBase implements OnInit {
    loading = false;
    saving = false;
    editing = false;

    isReadOnly = !this.isGranted('Pages.Tenant.Event.Settings.PromoCodes.Edit');

    columns: { binding: string; header: string; dataType: string; visible?: boolean; readOnly?: boolean; dataMap?: DataMap }[] = [];

    promoCodes: PromoCodesListDto[];

    @ViewChild('flexGrid', { static: false }) flexGrid: wjcGrid.FlexGrid;
    data: any[] = [];

    usedCodes: string[] = [];

    fileNameExcelFile: string;

    selectedProductFilter: string | null = null;

    discountTypeDataMap: DataMap = this.getDataMapFromAppEnum(ProductDiscountType, 'ProductDiscountType');

    get isDarkMode(): boolean {
        return this.appSession.theme.baseSettings.layout.darkMode;
    }

    getDataMapFromAppEnum(enumClass: Object, prefix: string = ''): DataMap {
        let pairs = [];
        Object.keys(enumClass).forEach((key, index) => {
            let val = enumClass[key];
            let name = prefix + key;
            let localizedName = this.l(name);
            if (!isNaN(val)) {
                pairs.push({ key: val, name: localizedName });
            }
        });
        return new DataMap(pairs, 'key', 'name');
    }

    constructor(private _eventService: EventServiceProxy, injector: Injector) {
        super(injector);
    }

    ngOnInit() {
        this.getPromoCodes();
    }

    reset() {
        this.editing = false;
        this.getPromoCodes();
    }

    setColumns(packageDiscounts: ProductPromoCodeDiscountListDto[], selectionDiscounts: ProductPromoCodeDiscountListDto[]) {
        this.columns = [
            { binding: 'code', header: 'Code', dataType: 'String', visible: true },
            { binding: 'type', header: 'Type', dataType: 'String', visible: true },
            { binding: 'description', header: 'Description', dataType: 'String', visible: true },
            { binding: 'uses', header: 'Uses', dataType: 'String', readOnly: true, visible: true },
            { binding: 'maximumUses', header: 'Maximum Uses', dataType: 'Number', visible: true },
            { binding: 'active', header: 'Active', dataType: 'Boolean', visible: true },
            { binding: 'expires', header: 'Expires', dataType: 'Date', visible: true },
            { binding: 'applyBasedOnEmailDomain', header: 'Apply To Email', dataType: 'Boolean', visible: true },
            { binding: 'emailDomains', header: 'Email Domains', dataType: 'String', visible: true },
        ];
        this.event.packages.forEach((p) => {
            this.columns.push({ binding: p.id + '-amount', header: p.name, dataType: 'Number', visible: true });
            this.columns.push({ binding: p.id + '-type', header: p.name, dataType: 'Number', dataMap: this.discountTypeDataMap, visible: true });
        });
        this.event.selections.forEach((p) => {
            this.columns.push({ binding: p.id + '-amount', header: p.name, dataType: 'Number', visible: true });
            this.columns.push({ binding: p.id + '-type', header: p.name, dataType: 'Number', dataMap: this.discountTypeDataMap, visible: true });
        });
    }

    get visibleColumns() {
        return this.columns.filter((c) => c.visible);
    }

    get selectedProductFilterText(): string {
        if (!this.selectedProductFilter) {
            return 'Show All Products';
        }
        
        // Find the package or selection name by ID
        const packageItem = this.event.packages.find(p => p.id === this.selectedProductFilter);
        if (packageItem) {
            return packageItem.name;
        }
        
        const selectionItem = this.event.selections.find(s => s.id === this.selectedProductFilter);
        if (selectionItem) {
            return selectionItem.name;
        }
        
        return 'Product Columns';
    }

    filterProductColumn(id: string) {
        this.selectedProductFilter = id;
        
        let productColumns = this.columns.filter((c) => c.binding.indexOf('-amount') >= 0 || c.binding.indexOf('-type') >= 0);

        productColumns.forEach((c) => (c.visible = true));

        if (id) {
            productColumns.filter((c) => c.binding.indexOf(id) < 0).forEach((c) => (c.visible = false));
        }
    }

    getPromoCodes() {
        this.loading = true;
        this._eventService
            .getPromoCodes(this.event.id)
            .pipe(
                tap(() => setTimeout(() => this.flexGrid.autoSizeColumns(), 0)),
                finalize(() => (this.loading = false))
            )
            .subscribe((result) => {
                this.promoCodes = result.items;
                this.setColumns(
                    _.flatMap(this.promoCodes, (p) => p.packageDiscounts),
                    _.flatMap(this.promoCodes, (p) => p.selectionDiscounts)
                );
                this.data = this.promoCodes.map((item) => {
                    let row = {
                        code: item.code,
                        type: item.type || '',
                        description: item.description || '',
                        uses: item.uses,
                        maximumUses: item.maximumUses || '',
                        active: item.isActive,
                        expires: item.activeUntil ? item.activeUntil.toJSDate() : '',
                        applyBasedOnEmailDomain: item.applyBasedOnEmailDomain,
                        emailDomains: item.emailDomains,
                    };
                    item.packageDiscounts.forEach((p) => {
                        row[p.productId + '-amount'] = p.amount;
                        row[p.productId + '-type'] = p.type;
                    });
                    item.selectionDiscounts.forEach((p) => {
                        row[p.productId + '-amount'] = p.amount;
                        row[p.productId + '-type'] = p.type;
                    });
                    return row;
                });
                this.usedCodes = this.promoCodes.filter((p) => p.uses > 0).map((p) => p.code);
            });
    }

    edit() {
        this.editing = true;
    }
    cancelEdit() {
        this.message.confirm('You will lose data on this form', 'Really Cancel?', (isConfirmed) => {
            if (isConfirmed) {
                this.editing = false;
                this.getPromoCodes();
            }
        });
    }

    get validationErrors(): string[] {
        let returnVal = [];
        let codeCounts = _.countBy(
            this.data.filter((row) => row.code),
            (row) => row.code.toUpperCase()
        );
        Object.keys(codeCounts)
            .filter((key) => codeCounts[key] > 1)
            .forEach((c) => returnVal.push(c + ' is a duplicate. '));
        this.usedCodes.filter((c) => !this.data.some((row) => c.localeCompare(row.code) === 0)).forEach((c) => returnVal.push(c + 'has been used and must be included. '));
        return returnVal;
    }

    saveFromEdit() {
        this.saving = true;

        let dto = this.data.map((row) => {
            let packageDiscounts = this.event.packages.map(
                (p) =>
                    new ProductPromoCodeDiscountEditDto({
                        productId: p.id,
                        amount: row[p.id + '-amount'],
                        type: row[p.id + '-type'],
                    })
            );

            let selectionDiscounts = this.event.selections.map(
                (p) =>
                    new ProductPromoCodeDiscountEditDto({
                        productId: p.id,
                        amount: row[p.id + '-amount'],
                        type: row[p.id + '-type'],
                    })
            );

            return new PromoCodesEditDto({
                code: row.code,
                type: row.type,
                description: row.description,
                maximumUses: row.maximumUses,
                isActive: row.active,
                activeUntil: row.expires ? DateTime.fromJSDate(moment(row.expires).toDate()) : null,
                applyBasedOnEmailDomain: row.applyBasedOnEmailDomain,
                emailDomains: row.emailDomains,
                packageDiscounts: packageDiscounts,
                selectionDiscounts: selectionDiscounts,
            });
        });

        this._eventService
            .putPromoCodes(this.event.id, dto)
            .pipe(finalize(() => (this.saving = false)))
            .subscribe(() => {
                this.notify.success(this.l('SavedSuccessfully'));
                this.editing = false;
            });
    }

    // Save FlexGrid to xlsx file.
    exportExcelFile() {
        let component = this;
        let flexGrid = this.flexGrid;

        if (flexGrid) {
            let fileName;
            if (!!this.fileNameExcelFile) {
                fileName = this.fileNameExcelFile;
            } else {
                fileName = this.event.name + '-Used-PromoCodes.xlsx';
            }

            FlexGridXlsxConverter.saveAsync(
                flexGrid,
                { includeColumnHeaders: true },
                fileName,
                function (base64) {},
                function (reason) {
                    component.message.error('Error Exporting');
                }
            );
        }
    }
}
