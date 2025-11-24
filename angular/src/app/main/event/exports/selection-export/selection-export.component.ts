import { Component, Injector } from '@angular/core';
import { ExportComponentBase } from '../export-component-base.component';
import { ProductListDto, ReportsServiceProxy, RegistrantBaseExportDto } from '@shared/service-proxies/service-proxies';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'app-selection-export',
    templateUrl: './selection-export.component.html',
    styleUrls: ['./selection-export.component.css'],
    animations: [appModuleAnimation()]
})
export class SelectionExportComponent extends ExportComponentBase {

    get fileName() { return this.event.name + '_Attendees_With_' + this.selectedSelection.name + '.xlsx'; }

    constructor(
        injector: Injector,
        private _reportsService: ReportsServiceProxy
    ) {
        super(injector);
    }

    data = null;
    itemsCount: number = null;

    selections = this.event.selections;

    loading = false;

    selectedSelection: ProductListDto = null;

    getSelectionExport(selection: ProductListDto) {
        if (selection) {
            this.loading = true;
            this._reportsService.getRegistrantsSelectionExport(this.event.id, selection.id)
                .pipe(
                    finalize(() => this.loading = false),
                    finalize(() => this.loadColumns())
                )
                .subscribe((result) => {
                    this.data = result.items.map(dto => {
                        let item = this.mapToRow(dto);
                        item.selectionName = selection.name;
                        item.selectionSaleDate = this.flexGridDate(dto.salesLedger.selectionSales.find(s => s.selection.id == selection.id).creationTime); // todo should sort and then grab last, but this works most of the time for the business.
                        item.selectionQuantity = dto.salesLedger.selectionSales.find(s => s.selection.id === selection.id).quantity;
                        item.selectionTotalPrice = dto.salesLedger.selectionSales.find(s => s.selection.id === selection.id).totalPrice;
                        return item;
                    });
                    this.itemsCount = this.data ? this.data.length : 0;
                });
        } else {
            this.data = null;
            this.itemsCount = null;
        }
    }

    get enabledColumns() {
        return this.columns
            .filter(col => !!col)
            .filter(x => x.enabled);
    }

    selectAll() {
        this.columns
            .filter(col => !!col)
            .forEach(col => col.enabled = true);
    }
    selectNone() {
        this.columns
            .filter(col => !!col)
            .forEach(col => col.enabled = false);
    }

    loadColumns() {
        let storedValue = JSON.parse(localStorage.getItem('selectionExportColumns'));
        if (storedValue) {
            storedValue.forEach(enabledColumn => {
                let column = this.columns.find(col => col.binding === enabledColumn);
                if (column) {
                    column.enabled = true;
                }
            });
        }
    }
    saveColumns() {
        let columns = this.enabledColumns.map(col => col.binding);
        localStorage.setItem('selectionExportColumns', JSON.stringify(columns));
        this.notify.success('Columns Saved');
    }

    
    selectionColumns: any[] = [
        { binding: 'selectionName', header: 'Name', dataType: 'String' },
        { binding: 'selectionSaleDate', header: 'Sale Date', dataType: 'Date' },
        { binding: 'selectionQuantity', header: 'Quantity', dataType: 'Number' },
        { binding: 'selectionTotalPrice', header: 'Total Price', dataType: 'Number' }
    ];

    contactColumns: any[] = [
        { binding: 'clientId', header: 'Id', dataType: 'String' },
        { binding: 'memberId', header: 'Member Number', dataType: 'String' },
        { binding: 'promoCodeCode', header: 'Promo Code', dataType: 'String' },
        { binding: 'confirmationNumber', header: 'Confirmation Number', dataType: 'String', format: 'D' },
        { binding: 'registrationFormName', header: 'Registration Form', dataType: 'String' },
        { binding: 'type', header: 'Type', dataType: 'String' },
        { binding: 'status', header: 'Status', dataType: 'Number', dataMap: this.statusDataMap },
        { binding: 'creationTime', header: this.l('DayRegistered'), dataType: 'Date' },
        { binding: 'verifiedTime', header: this.l('VerifiedTime'), dataType: 'Date' },
        { binding: 'cancellationTime', header: this.l('CancellationTime'), dataType: 'Date' },
        { binding: 'firstName', header: 'First Name', dataType: 'String' },
        { binding: 'lastName', header: 'Last Name', dataType: 'String' },
        { binding: 'firstNameAlias', header: 'First Name on Badge', dataType: 'String' },
        { binding: 'lastNameAlias', header: 'Last Name on Badge', dataType: 'String' },
        { binding: 'fullName', header: 'Full Name', dataType: 'String' },
        { binding: 'prefix', header: 'Prefix', dataType: 'String' },
        { binding: 'credentials', header: 'Credentials', dataType: 'String' },
        { binding: 'title', header: 'Title', dataType: 'String' },
        { binding: 'emailAddress', header: 'Email', dataType: 'String' },
        { binding: 'emailCC', header: 'Email CC', dataType: 'String' },
        { binding: 'companyName', header: 'Company Name', dataType: 'String' },
        { binding: 'exhibitingCompanyCompanyName', header: 'Exhibiting Company Name', dataType: 'Date' },
        { binding: 'exhibitingCompanyBoothNumber', header: 'Booth Number', dataType: 'Date' },
        { binding: 'phoneNumberE164', header: 'Phone (E.164)', dataType: 'String' },
        { binding: 'phoneNumberDialedFromUS', header: 'Phone (If Dialed from USA)', dataType: 'String' },
        { binding: 'phoneNumberNational', header: 'Phone (National)', dataType: 'String' },
        { binding: 'dateOfBirth', header: 'Date of Birth', dataType: 'Date' },
        { binding: 'adaRequirements', header: 'ADA Requirements', dataType: 'String' },
        { binding: 'dietaryRestrictions', header: 'Dietary Restrictions', dataType: 'String' },
        { binding: 'addressLine1', header: 'Address Line 1', dataType: 'String' },
        { binding: 'addressLine2', header: 'Address Line 2', dataType: 'String' },
        { binding: 'addressCity', header: 'Address City', dataType: 'String' },
        { binding: 'addressAdministrativeDivision', header: 'Address State / Province / Region', dataType: 'String' },
        { binding: 'addressStateCode', header: 'Address State Code', dataType: 'String' },
        { binding: 'addressPostalCode', header: 'Address Zip / Postal Code', dataType: 'String' },
        { binding: 'addressCountry', header: 'Address Country', dataType: 'String' },
        { binding: 'notes', header: 'Notes', dataType: 'String' },
        { binding: 'notes2', header: 'Notes 2', dataType: 'String' },
        { binding: 'notes3', header: 'Notes 3', dataType: 'String' }
    ];

    get columns(): any[] {
        return _.concat(this.contactColumns,
            this.selectionColumns);
    }
    
    mapToRow(dto: RegistrantBaseExportDto): any {
        return {
            clientId: dto.clientId,
            memberId: dto.memberId,
            hasPhoto: !!dto.photoId,
            promoCodeCode: dto.promoCodeCode,
            confirmationNumber: dto.confirmationNumber,
            registrationFormName: dto.registrationFormName,
            type: dto.type,
            status: dto.status,
            creationTime: this.flexGridDate(dto.creationTime) || '',
            verifiedTime: this.flexGridDate(dto.verifiedTime) || '',
            cancellationTime: this.flexGridDate(dto.cancellationTime) || '',
            firstName: dto.firstName,
            lastName: dto.lastName,
            firstNameAlias: dto.firstNameAlias,
            lastNameAlias: dto.lastNameAlias,
            fullName: dto.fullName,
            prefix: dto.prefix,
            credentials: dto.credentials,
            title: dto.title,
            emailAddress: dto.emailAddress,
            emailCC: dto.emailCC,
            companyName: dto.companyName,
            exhibitingCompanyCompanyName: dto.exhibitingCompanyCompanyName,
            exhibitingCompanyBoothNumber: dto.exhibitingCompanyBoothNumber,
            phoneNumberE164: dto.phoneNumberE164,
            phoneNumberDialedFromUS: dto.phoneNumberDialedFromUS,
            phoneNumberNational: dto.phoneNumberNational,
            dateOfBirth: dto.dateOfBirth ? dto.dateOfBirth : '',
            adaRequirements: dto.adaRequirements,
            dietaryRestrictions: dto.dietaryRestrictions,
            addressLine1: dto.addressLine1,
            addressLine2: dto.addressLine2,
            addressCity: dto.addressCity,
            addressAdministrativeDivision: dto.addressAdministrativeDivision,
            addressStateCode: dto.addressStateCode,
            addressPostalCode: dto.addressPostalCode,
            addressCountry: dto.addressCountry,
            notes: dto.notes,
            notes2: dto.notes2,
            notes3: dto.notes3
        };
    }

    get isDarkMode(): boolean {
        return this.appSession.theme.baseSettings.layout.darkMode;
    }

}
