import { Component, OnInit, Injector, ViewChild, ElementRef } from '@angular/core';
import { ExportComponentBase } from '../export-component-base.component';
import { ReportsServiceProxy, RegistrantFullExportDto, JournalEntryType } from '@shared/service-proxies/service-proxies';
import { appModuleAnimation } from '@shared/animations/routerTransition';

import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';
import { fadeInOutAnimation } from '@shared/animations/componentTransition';
import { FlexGrid } from '@grapecity/wijmo.grid';

@Component({
    selector: 'app-full-export',
    templateUrl: './full-export.component.html',
    styleUrls: ['./full-export.component.css'],
    animations: [appModuleAnimation(), fadeInOutAnimation()]
})
export class FullExportComponent extends ExportComponentBase implements OnInit {
    get fileName() {
        return this.event.name + '_Attendees_Full_Export.xlsx';
    }

    constructor(injector: Injector, private _reportsService: ReportsServiceProxy) {
        super(injector);
    }
    @ViewChild('flexGrid') flexGrid: WjFlexGrid;

    data = [];
    loading = true;
    stillFetching = true;

    saveAs = '';
    definitions = new Array<string>();
    selectedDefinition = '';
    pageNumber = 1;
    pageSize = 1000;

    JournalEntryTypeLabels = [
        { text: 'Unknown', key: 0 },
        { text: 'CreditCard Purchase', key: 1 },
        { text: 'CreditCard Void', key: 2 },
        { text: 'CreditCard Refund', key: 3 },
        { text: 'CreditCard Authorize', key: 10 },
        { text: 'CreditCard Capture', key: 11 },
        { text: 'Cash', key: 31 },
        { text: 'Check', key: 41 },
        { text: 'Purchase Order', key: 51 },
        { text: 'Other', key: 61 },
        { text: 'GroupPayment Allocation', key: 71 },
    ];

    fetchDataChunk(): void {
        this._reportsService
            .getRegistrantsFullExportPaged(this.event.id, this.pageNumber, this.pageSize)
            .pipe(
                finalize(() => {
                    this.loading = false;
                })
            )
            .subscribe((result) => {
                if (result.items.length > 0) {
                    const mappedChunk = this.mapchunktodata(result.items);
                    //   this.data.push(... result.items); // Append new data to existing data
                    this.data = [...this.data, ...mappedChunk];
                    this.notifyGridDataChanged();
                    this.pageNumber++;
                    this.fetchDataChunk(); // Fetch next chunk
                } else {
                    this.stillFetching = false;
                }
            });
    }

    mapchunktodata(data: any[]): any[] {
        return data.map((dto) => {
            let item = this.mapToRow(dto);

            //flatten dto into item
            item.salesLedgerProductSalesTotalPrice = dto.salesLedgerProductSalesTotalPrice;
            item.salesLedgerTotalPaid = dto.salesLedgerTotalPaid;
            item.salesLedgerBalanceDue = dto.salesLedgerBalanceDue;

            item.packageName = _.get(dto, 'salesLedger.packageSale.package.name', '');
            item.creationTime = this.flexGridDate(_.get(dto, 'salesLedger.packageSale.creationTime', ''));
            item.packageSalesPrice = _.get(dto, 'salesLedger.packageSale.salesPrice', '');
            item.packageDiscountAmount = _.get(dto, 'salesLedger.packageSale.discountAmount', '');
            item.packageTotalPrice = _.get(dto, 'salesLedger.packageSale.totalPrice', '');

            //pivot selections
            dto.salesLedger.selectionSales.forEach((selectionSale) => {
                let key = 'selection-' + selectionSale.selection.id;
                item[key] = true;

                item[key + '-name'] = selectionSale.selection.name;
                item[key + '-creationTime'] = this.flexGridDate(selectionSale.creationTime);
                item[key + '-quantity'] = selectionSale.quantity;
                item[key + '-salesPrice'] = selectionSale.salesPrice;
                item[key + '-discountAmount'] = selectionSale.discountAmount;
                item[key + '-totalPrice'] = selectionSale.totalPrice;
            });

            let transactionCount = 1;
            dto.salesLedger.entries.forEach((entry) => {
                let key = 'transaction-' + transactionCount;
                item[key] = true;
                item[key + '-orderId'] = entry.orderId;
                let textValue = this.JournalEntryTypeLabels.find((label) => label.key === entry.type);
                if (textValue) {
                    item[key + '-type'] = textValue.text;
                } else {
                    item[key + '-type'] = entry.type;
                }
                item[key + '-amount'] = entry.amount.toFixed(2);

                let existingColumn = this.transactionActualColumns.find((col) => col.binding === key + '-orderId');
                if (!existingColumn) {
                    this.transactionActualColumns.push({ binding: key + '-orderId', header: key + '-orderId', dataType: 'String', hidden: true });
                }
                existingColumn = this.transactionActualColumns.find((col) => col.binding === key + '-type');
                if (!existingColumn) {
                    this.transactionActualColumns.push({ binding: key + '-type', header: key + '-type', dataType: 'String', hidden: true });
                }
                existingColumn = this.transactionActualColumns.find((col) => col.binding === key + '-amount');
                if (!existingColumn) {
                    this.transactionActualColumns.push({ binding: key + '-amount', header: key + '-amount', dataType: 'String', hidden: true });
                }
                transactionCount++;
            });

            //pivot demographics
            let demoGrouping = _.groupBy(dto.demographicAnswers, (d) => d.prompt);
            Object.keys(demoGrouping).forEach((prompt) => {
                let demographicAnswer = demoGrouping[prompt].map((d) => d.value).join(', ');
                let key = 'demographic-' + prompt;
                item[key] = demographicAnswer;

                let existingColumn = this.demographicColumns.find((col) => col.binding === key);
                if (!existingColumn) {
                    this.demographicColumns.push({ binding: key, header: prompt, dataType: 'String' });
                }
            });

            //pivot OtherEmailAddresses
            let otherEmailsGrouping = _.groupBy(dto.otherEmailAddresses, (d) => d.key);
            Object.keys(otherEmailsGrouping).forEach((otherKey) => {
                let otherValues = otherEmailsGrouping[otherKey].map((d) => d.value).join(', ');
                let key = 'other-' + otherKey;
                item[key] = otherValues;

                let existingColumn = this.otherFieldsColumns.find((col) => col.binding === key);
                if (!existingColumn) {
                    this.otherFieldsColumns.push({ binding: key, header: otherKey, dataType: 'String' });
                }
            });
            //pivot OtherAddresses
            let otherAddressesGrouping = _.groupBy(dto.otherAddresses, (d) => d.key);
            Object.keys(otherAddressesGrouping).forEach((otherKey) => {
                let otherValues = otherAddressesGrouping[otherKey].map((d) => d.value).join(', ');
                let key = 'other-' + otherKey;
                item[key] = otherValues;

                let existingColumn = this.otherFieldsColumns.find((col) => col.binding === key);
                if (!existingColumn) {
                    this.otherFieldsColumns.push({ binding: key, header: otherKey, dataType: 'String' });
                }
            });
            //pivot OtherPhoneNumbers
            let otherPhonesGrouping = _.groupBy(dto.otherPhoneNumbers, (d) => d.key);
            Object.keys(otherPhonesGrouping).forEach((otherKey) => {
                let otherValues = otherPhonesGrouping[otherKey].map((d) => d.value).join(', ');
                let key = 'other-' + otherKey;
                item[key] = otherValues;

                let existingColumn = this.otherFieldsColumns.find((col) => col.binding === key);
                if (!existingColumn) {
                    this.otherFieldsColumns.push({ binding: key, header: otherKey, dataType: 'String' });
                }
            });

            //pivot otherFields
            let otherFieldsGrouping = _.groupBy(dto.otherFields, (d) => d.key);
            Object.keys(otherFieldsGrouping).forEach((otherKey) => {
                let otherValues = otherFieldsGrouping[otherKey].map((d) => d.value).join(', ');
                let key = 'other-' + otherKey;
                item[key] = otherValues;

                let existingColumn = this.otherFieldsColumns.find((col) => col.binding === key);
                if (!existingColumn) {
                    this.otherFieldsColumns.push({ binding: key, header: otherKey, dataType: 'String' });
                }
            });

            return item;
        });
    }

    notifyGridDataChanged(): void {
        this.flexGrid.invalidate();
        this.flexGrid.refresh(true);
    }

    ngOnInit() {
        this.loadDefinitions();

        this.addColumns();
        this.fetchDataChunk();
    }

    addColumns() {
        this.packageColumns = [
            { binding: 'packageName', header: 'Package Name', dataType: 'String' },
            { binding: 'creationTime', header: 'Package Sale Date', dataType: 'Date' },
            { binding: 'packageSalesPrice', header: 'Package Sales Price', dataType: 'Number' },
            { binding: 'packageDiscountAmount', header: 'Package Discount Amount', dataType: 'Number' },
            { binding: 'packageTotalPrice', header: 'Package Total Price', dataType: 'Number' },
        ];

        //add selection columns by display order
        this.event.selections
            .sort((a, b) => a.displayOrder - b.displayOrder)
            .forEach(s => {
                let key = 'selection-' + s.id;

                this.selectionColumns.push({
                    selection: s,
                    columns: [
                        { binding: key + '-name', header: s.name, dataType: 'String' },
                        { binding: key + '-creationTime', header: s.name, dataType: 'Date' },
                        { binding: key + '-quantity', header: s.name + ' Quantity', dataType: 'Number' },
                        { binding: key + '-salesPrice', header: s.name + ' Sales Price', dataType: 'Number' },
                        { binding: key + '-discountAmount', header: s.name + ' Discount Amount', dataType: 'Number' },
                        { binding: key + '-totalPrice', header: s.name + ' Total Price', dataType: 'Number' },
                    ]
                });
            });
    }

    get enabledColumns() {
        return this.columns.filter(x => x && x.enabled);
    }

    selectAll() {
        this.columns
            .filter(col => !!col)
            .forEach(col => col.enabled = true);
        this.selectionColumnName = true;
        this.selectionColumnSaleDate = true;
        this.selectionColumnQuantity = true;
        this.selectionColumnSalesPrice = true;
        this.selectionColumnDiscountAmount = true;
        this.selectionColumnTotalPrice = true;
        this.demographicsPrompt = true;
        this.otherFields = true;
        
        // Enable all transaction columns
        this.transactionColumns.forEach((col) => (col.enabled = true));
        
    }
    selectNone() {
        this.columns.forEach(col => col.enabled = false);
        this.selectionColumnName = false;
        this.selectionColumnSaleDate = false;
        this.selectionColumnQuantity = false;
        this.selectionColumnSalesPrice = false;
        this.selectionColumnDiscountAmount = false;
        this.selectionColumnTotalPrice = false;
        this.demographicsPrompt = false;
        this.otherFields = false;
        
        // Disable all transaction columns
        this.transactionColumns.forEach((col) => (col.enabled = false));
        
    }


    private loadDefinitions() {
        let storedValue = JSON.parse(localStorage.getItem('fullExportDefinitions'));
        if (storedValue) {
            this.definitions = storedValue;
        }
    }
    private saveDefinitions() {
        localStorage.setItem('fullExportDefinitions', JSON.stringify(this.definitions));
    }

    saveDefinition(name: string) {
        this.saveColumns(name);
        this.saveFilters(name);
        this.notify.success('Saved ' + name);
        this.definitions.push(name);
        this.saveDefinitions();
        this.selectedDefinition = name;
        this.saveAs = '';
    }

    loadDefinition(name: string) {
        this.loadColumns(name);
        this.loadFilters(name);
        this.selectedDefinition = name;
    }

    deleteDefinition(name: string) {
        this.message.confirm('Delete ' + name,'', (result) => {
            if (result) {
                this.loadColumns();
                this.loadFilters();
                _.pull(this.definitions, name);
                this.saveDefinitions();
                this.selectedDefinition = '';
            }
        });
    }

    private loadColumns(name?: string) {
        let storedValue = JSON.parse(localStorage.getItem('fullExportColumns-' + name));
        if (storedValue) {
            // Reset all columns to disabled first
            this.columns.forEach((col) => {
                if (col) {
                    col.enabled = false;
                }
            });

            // Enable regular columns based on stored value
            this.columns.forEach((col) => {
                if (col && storedValue.find((s) => s === col.binding)) {
                    col.enabled = true;
                }
            });

            // Handle transaction columns
            if (this.transactionColumns) {
                const hasOrderId = storedValue.some(s => s.endsWith('-orderId'));
                const hasType = storedValue.some(s => s.endsWith('-type'));
                const hasAmount = storedValue.some(s => s.endsWith('-amount'));
                
                this.transactionColumns[0].enabled = hasOrderId;
                this.transactionColumns[1].enabled = hasType;
                this.transactionColumns[2].enabled = hasAmount;
            }

            // Handle selection columns
            if (this.selectionColumns) {
                this.selectionColumnName = storedValue.some(s => s.endsWith('-name'));
                this.selectionColumnSaleDate = storedValue.some(s => s.endsWith('-creationTime'));
                this.selectionColumnQuantity = storedValue.some(s => s.endsWith('-quantity'));
                this.selectionColumnSalesPrice = storedValue.some(s => s.endsWith('-salesPrice'));
                this.selectionColumnDiscountAmount = storedValue.some(s => s.endsWith('-discountAmount'));
                this.selectionColumnTotalPrice = storedValue.some(s => s.endsWith('-totalPrice'));
                this.selectionColumnsChanged();
            }

            // Handle demographic columns
            if (this.demographicColumns) {
                this.demographicsPrompt = storedValue.some(s => s.startsWith('demographic-'));
                this.demographicsColumnsChanged();
            }

            // Handle other fields
            if (this.otherFieldsColumns) {
                this.otherFields = storedValue.some(s => s.startsWith('other-'));
                this.otherFieldsColumnsChanged();
            }
        } else {
            this.selectNone();
        }
    }
    private saveColumns(name: string) {
        let columns = this.enabledColumns.map(col => col.binding);
        localStorage.setItem('fullExportColumns-' + name, JSON.stringify(columns));
    }

    private loadFilters(name?: string) {
        let storedValue = localStorage.getItem('fullExportFilters-' + name);
        if (storedValue) {
            setTimeout(() => {
                this.filter.filterDefinition = storedValue;
            }, 100);
        } else {
            this.filter.clear();
        }
    }
    private saveFilters(name: string) {
        localStorage.setItem('fullExportFilters-' + name, this.filter.filterDefinition);
    }


    mapToRow(dto: RegistrantFullExportDto): any {
        return {
            clientId: dto.clientId,
            memberId: dto.memberId,
            hasPhoto: !!dto.photoId,
            promoCodeCode: dto.promoCodeCode,
            confirmationNumber: dto.confirmationNumber,
            registrationFormName: dto.registrationFormName,
            type: dto.type,
            status: dto.status,
            paymentStatus: dto.salesLedgerPaymentStatus,
            daysOut: this.event.startDay ? this.event.startDay.diff(dto.creationTime, 'days') : 0,
            weeksOut: this.event.startDay ? this.event.startDay.diff(dto.creationTime, 'weeks') : 0,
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
            notes3: dto.notes3,
            marketingConsentThisEvent: dto.marketingConsent.thisEvent,
            marketingConsentFutureEvents: dto.marketingConsent.futureEvents,
            marketingConsentOtherEventsInMyOrg: dto.marketingConsent.otherEventsInMyOrg,
            registrantSSOLink: dto.registrantSSOLink
        };
    }

    get columns(): any[] {
        if (this.transactionColumns[0].enabled) {
            let orderIds = this.transactionActualColumns.filter((col) => col.binding.endsWith('-orderId'));
            orderIds.forEach((col) => (col.enabled = true));
        } else {
            let orderIds = this.transactionActualColumns.filter((col) => col.binding.endsWith('-orderId'));
            orderIds.forEach((col) => (col.enabled = false));
        }

        if (this.transactionColumns[1].enabled) {
            let orderIds = this.transactionActualColumns.filter((col) => col.binding.endsWith('-type'));
            orderIds.forEach((col) => (col.enabled = true));
        } else {
            let orderIds = this.transactionActualColumns.filter((col) => col.binding.endsWith('-type'));
            orderIds.forEach((col) => (col.enabled = false));
        }

        if (this.transactionColumns[2].enabled) {
            let orderIds = this.transactionActualColumns.filter((col) => col.binding.endsWith('-amount'));
            orderIds.forEach((col) => (col.enabled = true));
        } else {
            let orderIds = this.transactionActualColumns.filter((col) => col.binding.endsWith('-amount'));
            orderIds.forEach((col) => (col.enabled = false));
        }

        return _.concat(
            this.contactColumns,
            this.salesLedgerColumns,
            this.transactionActualColumns,
            this.packageColumns,
            _.flatMap(this.selectionColumns, sc => sc.columns),
            this.demographicColumns,
            this.otherFieldsColumns
        );
    }

    contactColumns: any[] = [
        { binding: 'clientId', header: 'Id', dataType: 'String' },
        { binding: 'memberId', header: 'Member Number', dataType: 'String' },
        { binding: 'promoCodeCode', header: 'Promo Code', dataType: 'String' },
        { binding: 'confirmationNumber', header: 'Confirmation Number', dataType: 'String', format: 'D' },
        { binding: 'registrationFormName', header: 'Registration Form', dataType: 'String' },
        { binding: 'type', header: 'Type', dataType: 'String' },
        { binding: 'status', header: 'Status', dataType: 'Number', dataMap: this.statusDataMap },
        { binding: 'paymentStatus', header: 'Payment Status', dataType: 'Number', dataMap: this.paymentStatusDataMap },
        { binding: 'daysOut', header: this.l('DaysOut'), dataType: 'Number' },
        { binding: 'weeksOut', header: this.l('WeeksOut'), dataType: 'Number' },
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
        { binding: 'exhibitingCompanyCompanyName', header: 'Exhibiting Company Name', dataType: 'String' },
        { binding: 'exhibitingCompanyBoothNumber', header: 'Booth Number', dataType: 'String' },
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
        { binding: 'notes3', header: 'Notes 3', dataType: 'String' },
        { binding: 'hasPhoto', header: 'Has Photo', dataType: 'Boolean' },
        { binding: 'marketingConsentThisEvent', header: 'Consents to Marketing for This Event', dataType: 'Boolean' },
        { binding: 'marketingConsentFutureEvents', header: 'Consents to Marketing for Future Events', dataType: 'Boolean' },
        { binding: 'marketingConsentOtherEventsInMyOrg', header: 'Consents to Marketing for Other Events', dataType: 'Boolean' },
        { binding: 'registrantSSOLink', header: 'Attendee Portal Link', dataType: 'String' }
    ];

    salesLedgerColumns: any[] = [
        { binding: 'salesLedgerProductSalesTotalPrice', header: 'Total Sales', dataType: 'Number', format: 'n2' },
        { binding: 'salesLedgerTotalPaid', header: 'Total Paid', dataType: 'Number', format: 'n2' },
        { binding: 'salesLedgerBalanceDue', header: 'Balance Due', dataType: 'Number', format: 'n2' },
    ];

    transactionColumns: any[] = [
        { binding: 'orderId', header: 'OrderID', dataType: 'String' },
        { binding: 'transactionType', header: 'Type', dataType: 'String' },
        { binding: 'amount', header: 'Amount', dataType: 'Number', format: 'n2' },
    ];
    transactionActualColumns: any[] = [];

    packageColumns: any[] = null;
    selectionColumns: any[] = [];

    selectionColumnName = false;
    selectionColumnSaleDate = false;
    selectionColumnQuantity = false;
    selectionColumnSalesPrice = false;
    selectionColumnDiscountAmount = false;
    selectionColumnTotalPrice = false;
    selectionColumnsChanged() {
        this.selectionColumns.forEach(selection => {
            selection.columns[0].enabled = this.selectionColumnName;
            selection.columns[1].enabled = this.selectionColumnSaleDate;
            selection.columns[2].enabled = this.selectionColumnQuantity;
            selection.columns[3].enabled = this.selectionColumnSalesPrice;
            selection.columns[4].enabled = this.selectionColumnDiscountAmount;
            selection.columns[5].enabled = this.selectionColumnTotalPrice;
        });
    }

    //pivoted columns

    demographicsPrompt = false;
    demographicsColumnsChanged() {
        this.demographicColumns
            .filter(col => !!col)
            .forEach(column => {
                column.enabled = this.demographicsPrompt;
            });
    }
    demographicColumns: any[] = [];

    otherFields = false;
    otherFieldsColumnsChanged() {
        this.otherFieldsColumns
            .filter(col => !!col)
            .forEach(column => {
                column.enabled = this.otherFields;
            });
    }
    otherFieldsColumns: any[] = [];
}
