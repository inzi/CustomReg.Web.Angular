import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { MembershipServiceProxy, MemberEditDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import * as wjcGridSheet from '@grapecity/wijmo.grid.sheet';
import * as wjcGrid from '@grapecity/wijmo.grid';
import { FlexGridXlsxConverter } from '@grapecity/wijmo.grid.xlsx';

import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { AppConsts } from '@shared/AppConsts';
import { FileUpload } from 'primeng/fileupload';
// import { FileUpload } from 'primeng/primeng';

@Component({
    selector: 'app-membership',
    templateUrl: './membership.component.html',
    styleUrls: ['./membership.component.css'],
    animations: [appModuleAnimation()]
})
export class MembershipComponent extends AppComponentBase implements OnInit {

    sheetName = 'Members';
    defaultExportFileName = this.event.name + '-Members.xlsx';

    columns: { binding: string, header: string, dataType: string, readOnly?: boolean }[] = [
        { binding: 'memberId', header: 'Member Number', dataType: 'String' },
        { binding: 'type', header: 'Type', dataType: 'String' },
        { binding: 'allowReuse', header: 'Allow Reuse?', dataType: 'Boolean' },
        { binding: 'firstName', header: 'First Name', dataType: 'String' },
        { binding: 'lastName', header: 'Last Name', dataType: 'String' },
        { binding: 'prefix', header: 'Prefix', dataType: 'String' },
        { binding: 'credentials', header: 'Credentials', dataType: 'String' },
        { binding: 'title', header: 'Title', dataType: 'String' },
        { binding: 'dateOfBirth', header: 'Date of Birth', dataType: 'Date' },
        { binding: 'emailAddress', header: 'Email', dataType: 'String' },
        { binding: 'companyName', header: 'Company Name', dataType: 'String' },
        { binding: 'phoneNumber', header: 'Phone Number', dataType: 'String' },
        { binding: 'addressLine1', header: 'Address Line 1', dataType: 'String' },
        { binding: 'addressLine2', header: 'Address Line 2', dataType: 'String' },
        { binding: 'addressCity', header: 'Address City', dataType: 'String' },
        { binding: 'addressAdministrativeDivision', header: 'Address State / Province / Region', dataType: 'String' },
        { binding: 'addressPostalCode', header: 'Address Zip / Postal Code', dataType: 'String' },
        { binding: 'addressCountry', header: 'Address Country', dataType: 'String' },
        { binding: 'adaRequirements', header: 'ADA Requirements', dataType: 'String' },
        { binding: 'dietaryRestrictions', header: 'Dietary Restrictions', dataType: 'String' },
        { binding: 'notes', header: 'Notes', dataType: 'String' },
        { binding: 'notes2', header: 'Notes 2', dataType: 'String' },
        { binding: 'notes3', header: 'Notes 3', dataType: 'String' },
        { binding: 'registerUrl', header: 'Registration Url', dataType: 'String', readOnly: true },
    ];

    @ViewChild('flexGrid') flexGrid: wjcGrid.FlexGrid;
    data: any[] = [];

    loadingItems = false;
    saving = false;

    bulkEditEnabled = false;

    editing = false;
    @ViewChild('editSheet') editSheet: wjcGridSheet.FlexSheet;

    fileNameExcelFile: string;

    get isDarkMode(): boolean {
        return this.appSession.theme.baseSettings.layout.darkMode;
    }

    constructor(
        private _membershipService: MembershipServiceProxy,
        private _httpClient: HttpClient,
        injector: Injector
    ) {
        super(injector);
    }

    ngOnInit() {
        this.getMembers();
    }

    getMembers() {
        this.loadingItems = true;
        this._membershipService.getMembers(this.event.id)
            .pipe(finalize(() => this.loadingItems = false))
            .subscribe(result => {
                //push data
                this.data = result.items.map(dto => {
                    let row = new MemberEditDto({
                        memberId: dto.memberId,
                        type: dto.type,
                        allowReuse: dto.allowReuse,
                        firstName: dto.firstName,
                        lastName: dto.lastName,
                        prefix: dto.prefix,
                        credentials: dto.credentials,
                        title: dto.title,
                        dateOfBirth: dto.dateOfBirth,
                        emailAddress: dto.emailAddress,
                        companyName: dto.companyName,
                        phoneNumber: dto.phoneNumber,
                        addressLine1: dto.address && dto.address.line1,
                        addressLine2: dto.address && dto.address.line2,
                        addressCity: dto.address && dto.address.city,
                        addressAdministrativeDivision: dto.address && dto.address.administrativeDivision,
                        addressPostalCode: dto.address && dto.address.postalCode,
                        addressCountry: dto.address && dto.address.country,
                        adaRequirements: dto.adaRequirements,
                        dietaryRestrictions: dto.dietaryRestrictions,
                        notes: dto.notes,
                        notes2: dto.notes2,
                        notes3: dto.notes3
                    });
                    (<any>row).registerUrl = dto.registerUrl;
                    return row;
                });
            });
        this.eventDataService.refresh(); //update event.membershipTypes
    }

    edit() {
        this.editing = true;
    }
    cancelEdit() {
        this.message.confirm(
            'You will lose data on this form',
            'Really Cancel?',
            isConfirmed => {
                if (isConfirmed) {
                    this.editing = false;
                    this.bulkEditEnabled = false;
                    this.getMembers();
                }
            }
        );
    }

    get validationErrors(): string[] {
        let returnVal = [];
        let codeCounts = _.countBy(this.data.filter(row => row.memberId), row => row.memberId.toUpperCase());
        Object.keys(codeCounts).filter(key => codeCounts[key] > 1)
            .forEach(c => returnVal.push(c + ' is a duplicate. '));
        return returnVal;
    }

    saveFromEdit() {
        this.saving = true;
        this._membershipService.putMembers(this.event.id, this.data)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.notify.success(this.l('SavedSuccessfully'));
                this.editing = false;
                this.bulkEditEnabled = false;
                this.getMembers();
            });
    }

    // Save FlexSheet to xlsxhttp file.
    exportToExcel() {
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
                function () {
                },
                function () {
                    component.message.error('Error Exporting');
                });
        }
    }

    uploadUrl: string = AppConsts.remoteServiceBaseUrl + '/Membership/ImportFromExcel?eventId=' + this.event.id;
    @ViewChild('ExcelFileUpload', { static: true }) excelFileUpload: FileUpload;

    uploadExcel(event: any): void {
        const formData: FormData = new FormData();
        const file = event.target.files[0];
        formData.append('file', file, file.name);

        this._httpClient
            .post<any>(this.uploadUrl, formData)
            .subscribe(response => {
                if (response.success) {
                    this.notify.success(this.l('ImportMembersProcessStart'));
                } else if (response.error != null) {
                    this.notify.error(this.l('ImportMembersUploadFailed'));
                }
            });
    }

    onUploadExcelError(): void {
        this.notify.error(this.l('ImportMembersUploadFailed'));
    }
}
