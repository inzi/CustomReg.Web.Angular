import { Component, OnInit, ViewChild, Injector, Output, EventEmitter } from '@angular/core';
import * as wjcGrid from '@grapecity/wijmo.grid';
import { AppComponentBase } from '@shared/common/app-component-base';
import { FlexGridXlsxConverter } from '@grapecity/wijmo.grid.xlsx';
import { ExhibitingCompanyServiceProxy, BulkEditExhibitingCompanyDto } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { Router, ActivatedRoute } from '@angular/router';

import { v4 as uuidv4 } from 'uuid';

@Component({
    selector: 'app-exhibiting-companies-bulk-edit',
    templateUrl: './exhibiting-companies-bulk-edit.component.html',
    styleUrls: ['./exhibiting-companies-bulk-edit.component.css'],
})
export class ExhibitingCompaniesBulkEditComponent extends AppComponentBase implements OnInit {
    @Output() onSave = new EventEmitter();
    @Output() onCancel = new EventEmitter();

    @ViewChild('flexGrid') flexGrid: wjcGrid.FlexGrid;

    sheetName = 'Exhibiting Companies';
    fileNameExcelFile: string;
    defaultExportFileName = this.event.name + '-Exhibitors.xlsx';

    loading = false;

    exhibitingCompanies = new Array<BulkEditExhibitingCompanyDto>();

    allotmentColumns = this.event.exhibitorPackages.map((p) => ({ name: p.name }));

    constructor(
        injector: Injector,
        private _exhibitingCompanyService: ExhibitingCompanyServiceProxy,
        private router: Router,
        private route: ActivatedRoute
    ) {
        super(injector);
    }

    ngOnInit() {
        this.getExhibitingCompanies();
    }

    getExhibitingCompanies(): void {
        this.loading = true;
        this._exhibitingCompanyService
            .getExhibitingCompaniesExport(this.event.id)
            .pipe(finalize(() => (this.loading = false)))
            .subscribe((result) => (this.exhibitingCompanies = result));
    }

    cancel() {
        this.message.confirm('', '', (result) => {
            if (result) {
                this.onCancel.emit(null);
            }
        });
    }

    save() {
        this.loading = true;
        this.exhibitingCompanies.forEach((e) => {
            if (!e.id && !e.clientId) {
                e.id = uuidv4();
            }
        });
        this._exhibitingCompanyService
            .putExhibitingCompanies(this.event.id, this.exhibitingCompanies)
            .pipe(finalize(() => (this.loading = false)))
            .subscribe(() => {
                this.notify.success('SuccessfullySaved');
                this.onSave.emit(null);
            });
    }

    // Save FlexSheet to xlsxhttp file.
    saveExcelFile() {
        let component = this;
        let flexGrid = this.flexGrid;

        if (flexGrid) {
            let fileName;
            if (!!this.fileNameExcelFile) {
                fileName = this.fileNameExcelFile;
            } else {
                fileName = this.defaultExportFileName;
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
