import { Injector, ViewChild, Directive } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { RegistrantStatus, PaymentStatus } from '@shared/service-proxies/service-proxies';

import { FlexGrid, DataMap } from '@grapecity/wijmo.grid';
import { FlexGridFilter } from '@grapecity/wijmo.grid.filter';
import { FlexGridXlsxConverter } from '@grapecity/wijmo.grid.xlsx';

import * as _ from 'lodash';
import * as moment from 'moment';

@Directive()
export abstract class ExportComponentBase extends AppComponentBase {

    abstract get fileName(): string;

    @ViewChild('flexGrid') flexGrid: FlexGrid;
    @ViewChild('filter') filter: FlexGridFilter;

    exporting = false;

    // DataMaps
    statusDataMap: DataMap = this.getDataMapFromAppEnum(RegistrantStatus, 'Status');
    paymentStatusDataMap: DataMap = this.getDataMapFromAppEnum(PaymentStatus, 'PaymentStatus');

    constructor(
        injector: Injector
    ) {
        super(injector);
    }

    //flexGrid dates were not being converted to the proper timezone when exported
    flexGridDate(moment: moment.Moment | any): Date {
        return moment ? new Date(moment.tz(abp.timing.timeZoneInfo.iana.timeZoneId).format('llll')) : null;
    }

    export() {
        this.exporting = true;
        let fileName = this.fileName;
        let component = this;
        setTimeout(() =>
            FlexGridXlsxConverter.saveAsync(this.flexGrid, { includeColumnHeaders: true }, fileName,
                function () {
                    component.exporting = false;
                },
                function () {
                    component.message.error('Error Exporting');
                    component.exporting = false;
                })
        , 300); //setTimeout to set it back in the js event loop so loading indicators fire first
    }

    getDataMapFromAppEnum(enumClass: Object, prefix: string = ''): DataMap {
        let pairs = [];
        Object.keys(enumClass).forEach((key) => {
            let val = enumClass[key];
            let name = prefix + key;
            let localizedName = this.l(name);
            if (!isNaN(val)) {
                pairs.push({ key: val, name: localizedName });
            }
        });
        return new DataMap(pairs, 'key', 'name');
    }

}
