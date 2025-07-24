import { Component, OnInit, Injector, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { RegistrantServiceProxy, RegistrantListDto, RegistrantStatus, PaymentStatus } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { Subject, fromEvent, BehaviorSubject, Subscription } from 'rxjs';

import { Table } from 'primeng/table';
// import { LazyLoadEvent, FileUpload } from 'primeng/primeng';
import { debounceTime, distinctUntilChanged, finalize, pluck, map, filter, buffer, take, tap } from 'rxjs/operators';
import { AppConsts } from '@shared/AppConsts';
import { HttpClient } from '@angular/common/http';
import { AddRegistrantModalComponent } from './add-registrant-modal/add-registrant-modal.component';
import { FileUpload } from 'primeng/fileupload';
import { LazyLoadEvent } from 'primeng/api';

@Component({
    selector: 'attendees',
    templateUrl: './attendees.component.html',
    styleUrls: ['./attendees.component.less'],
    animations: [appModuleAnimation()]
})
export class AttendeesComponent extends AppComponentBase implements OnInit, OnDestroy {

    @ViewChild('registrantsGrid') registrantsGrid: Table;
    rows = 20;
    totalRecords: number;

    registrants: RegistrantListDto[];

    selectedRegistrant: RegistrantListDto;

    private loading = new BehaviorSubject(true);
    loading$ = this.loading.asObservable();

    loadingRegistrant = false;

    subs: Subscription[] = [];

    @ViewChild('addRegistrantModal') addRegistrantModal: AddRegistrantModalComponent;

    uploadUrl: string;
    @ViewChild('ExcelFileUpload', { static: true }) excelFileUpload: FileUpload;

    @ViewChild('globalSearch') globalSearch: ElementRef;
    @ViewChild('firstNameFilter') firstNameFilter: ElementRef;
    @ViewChild('lastNameFilter') lastNameFilter: ElementRef;
    @ViewChild('companyNameFilter') companyNameFilter: ElementRef;
    @ViewChild('confirmationNumberFilter') confirmationNumberFilter: ElementRef;
    @ViewChild('emailFilter') emailFilter: ElementRef;
    @ViewChild('clientIdFilter') clientIdFilter: ElementRef;
    @ViewChild('memberIdFilter') memberIdFilter: ElementRef;
    @ViewChild('promoCodeFilter') promoCodeFilter: ElementRef;

    lazyRefreshEvent: LazyLoadEvent;

    private filterDebouncer = new Subject<{ value: any, field: string, matchMode: string }>();

    packageIds = this.event.packages.map(x => ({ label: x.name, value: x.id }));
    types = this.event.registrantTypes.map(x => ({ label: x, value: x }));

    registrantStatusNames = this.event.settings.isQualificationEnabled ?
        [
            { label: this.l('StatusUnknown'), value: RegistrantStatus.Unknown },
            { label: this.l('StatusCanceled'), value: RegistrantStatus.Canceled },
            { label: this.l('StatusBlocked'), value: RegistrantStatus.Blocked },
            { label: this.l('StatusRegistered'), value: RegistrantStatus.Registered },
            { label: this.l('StatusPending'), value: RegistrantStatus.Pending },
            { label: this.l('StatusQualified'), value: RegistrantStatus.Qualified },
            { label: this.l('StatusUnqualified'), value: RegistrantStatus.Unqualified },
            { label: this.l('StatusInformationRequested'), value: RegistrantStatus.InformationRequested },
            { label: this.l('StatusInformationProvided'), value: RegistrantStatus.InformationProvided },
            { label: this.l('StatusVerified'), value: RegistrantStatus.Verified }
        ] :
        [
            { label: this.l('StatusUnknown'), value: RegistrantStatus.Unknown },
            { label: this.l('StatusCanceled'), value: RegistrantStatus.Canceled },
            { label: this.l('StatusBlocked'), value: RegistrantStatus.Blocked },
            { label: this.l('StatusRegistered'), value: RegistrantStatus.Registered },
            { label: this.l('StatusVerified'), value: RegistrantStatus.Verified }
        ];

    registrantPaymentStatusNames = [
        { label: this.l('PaymentStatusUnknown'), value: PaymentStatus.Unknown },
        { label: this.l('PaymentStatusPaidInFull'), value: PaymentStatus.PaidInFull },
        { label: this.l('PaymentStatusBalanceOwed'), value: PaymentStatus.BalanceOwed },
        { label: this.l('PaymentStatusRefundDue'), value: PaymentStatus.RefundDue }
    ];

    editingColumns = false;
    optionalColumns = {
        packageName: true,
        type: false,
        status: false,
        paymentStatus: false,
        confirmationNumber: false,
        clientId: false,
        memberId: false,
        promoCode: false,
        email: false,
    };

    loadOptionalColumns() {
        let storedValue = JSON.parse(localStorage.getItem('attendeesOptionalColumns'));
        if (storedValue) {
            this.optionalColumns.packageName = !!storedValue.packageName;
            this.optionalColumns.type = !!storedValue.type;
            this.optionalColumns.status = !!storedValue.status;
            this.optionalColumns.paymentStatus = !!storedValue.paymentStatus;
            this.optionalColumns.confirmationNumber = !!storedValue.confirmationNumber;
            this.optionalColumns.clientId = !!storedValue.clientId;
            this.optionalColumns.memberId = !!storedValue.memberId;
            this.optionalColumns.promoCode = !!storedValue.promoCode;
            this.optionalColumns.email = !!storedValue.email;
        }
    }
    saveOptionalColumns() {
        localStorage.setItem('attendeesOptionalColumns', JSON.stringify(this.optionalColumns));
    }

    ngOnInit() {
        this.subscribeToKeyPresses();
        this.loadOptionalColumns();

        this.subs.push(
            this.route.params.subscribe(params => {
                let registrantId = params['registrantId'];
                if (registrantId) {
                    this.selectRegistrantById(registrantId);
                }
            })
        );
    }

    ngOnDestroy() {
        this.subs.forEach(sub => sub.unsubscribe());
    }

    refresh() {
        if (this.lazyRefreshEvent) {
            // Store the currently selected registrant ID before refreshing
            const selectedRegistrantId = this.selectedRegistrant && this.selectedRegistrant.id;
            this.getRegistrantsLazy(this.lazyRefreshEvent, selectedRegistrantId);
        }
    }

    getRegistrantsLazy(event: LazyLoadEvent, previouslySelectedRegistrantId?: string) {
        this.lazyRefreshEvent = event;
        this.loading.next(true);

        let sorting = event.sortField + ' ' + (event.sortOrder === 1 ? 'ASC' : 'DESC');

        this._registrantService.getRegistrants(
            this.event.id,
            event.filters.clientId ? event.filters.clientId.value : undefined,
            event.filters.memberId ? event.filters.memberId.value : undefined,
            event.filters.confirmationNumber ? event.filters.confirmationNumber.value : undefined,
            event.filters.promoCode ? event.filters.promoCode.value : undefined,
            event.filters.firstName ? event.filters.firstName.value : undefined,
            event.filters.lastName ? event.filters.lastName.value : undefined,
            event.filters.companyName ? event.filters.companyName.value : undefined,
            event.filters.emailAddress ? event.filters.emailAddress.value : undefined,
            event.filters.packageIds ? event.filters.packageIds.value : undefined,
            event.filters.type ? event.filters.type.value : undefined,
            event.filters.status ? event.filters.status.value : undefined,
            event.filters.paymentStatus ? event.filters.paymentStatus.value : undefined,
            event.filters.creationTime ? event.filters.creationTime.value : undefined,
            undefined, undefined,
            sorting,
            event.rows, event.first
        )
            .pipe(finalize(() => this.loading.next(false)))
            .subscribe(result => {
                this.registrants = result.items;
                this.totalRecords = result.totalCount;
                
                // If we had a previously selected registrant, check if it still exists in the results
                if (previouslySelectedRegistrantId) {
                    const stillExists = this.registrants.some(r => r.id === previouslySelectedRegistrantId);
                    if (!stillExists) {
                        // The selected registrant was deleted, clear the selection
                        this.selectedRegistrant = null;
                        // Clear the URL for deep linking
                        const url = this.router.createUrlTree(['attendees'], { relativeTo: this.route.parent }).toString();
                        this.location.go(url);
                    }
                } else if (this.registrants.length === 1) {
                    // Only auto-select if there's exactly one registrant and no previous selection
                    this.selectedRegistrant = this.registrants[0];
                }
            });
    }

    constructor(
        injector: Injector,
        private _registrantService: RegistrantServiceProxy,
        private route: ActivatedRoute,
        private router: Router,
        private location: Location,
        private _httpClient: HttpClient
    ) {
        super(injector);
        this.uploadUrl = AppConsts.remoteServiceBaseUrl + '/Registrants/ImportFromExcel?eventId=' + this.event.id;
    }

    selectedRegistrantChange(value: RegistrantListDto) {
        if (value && value.id) {
            this.selectedRegistrant = value;

            //update URL for deep linking
            const url = this
                .router
                .createUrlTree(['attendees', this.selectedRegistrant.id], { relativeTo: this.route.parent })
                .toString();

            this.location.go(url);
        }
    }

    selectRegistrantById(registrantId: string) {
        this.loading$ //wait for next time the grid is loaded
            .pipe(
                filter(x => x === false),
                take(1)
            )
            .subscribe(() => {
                let registrantLoaded = this.registrants && this.registrants.find(x => x.id === registrantId);
                if (registrantLoaded) {
                    //registrant is already in grid
                    this.selectedRegistrant = registrantLoaded;
                } else {
                    //go get him
                    this.loadingRegistrant = true;
                    this._registrantService.getRegistrant(registrantId)
                        .pipe(finalize(() => this.loadingRegistrant = false))
                        .subscribe(result => {
                            let rowItem = RegistrantListDto.fromJS(result);
                            this.registrants.unshift(rowItem); //put at beginning of grid
                            this.selectedRegistrant = rowItem;
                        });
                }
            });
    }


    modified(registrant: RegistrantListDto) {
        Object.assign(this.selectedRegistrant, registrant);
    }

    getRegistrantStatusName(status: number) {
        return this.registrantStatusNames.find(x => x.value === status).label;
    }

    getRegistrantPaymentStatusName(status: number) {
        return this.registrantPaymentStatusNames.find(x => x.value === status).label;
    }

    reset() {
        this.firstNameFilter.nativeElement.value = '';
        this.lastNameFilter.nativeElement.value = '';
        this.companyNameFilter.nativeElement.value = '';
        if (this.confirmationNumberFilter) {
            this.confirmationNumberFilter.nativeElement.value = '';
        }
        if (this.emailFilter) {
            this.emailFilter.nativeElement.value = '';
        }
        if (this.clientIdFilter) {
            this.clientIdFilter.nativeElement.value = '';
        }
        if (this.memberIdFilter) {
            this.memberIdFilter.nativeElement.value = '';
        }
        if (this.promoCodeFilter) {
            this.promoCodeFilter.nativeElement.value = '';
        }

        this.registrantsGrid.filters = {};
        this.lazyRefreshEvent.filters = {};
        this.refresh();
    }

    subscribeToKeyPresses() {
        //https://hackernoon.com/using-observables-to-make-our-app-work-with-barcode-scanners-e8a673fba625

        let MAX_INTERVAL_BETWEEN_EVENTS_IN_MS = 50;

        let keyCode$ = fromEvent(document, 'keyup')
            .pipe(
                filter(() => !this.addRegistrantModal.active), //if we are adding someone, do not listen
                pluck('keyCode'),
                map(x => +x)
            ); //+ converts to number

        let scannerString$ = keyCode$.pipe(
            buffer(keyCode$.pipe(debounceTime(MAX_INTERVAL_BETWEEN_EVENTS_IN_MS))),
            filter(keys => keys.length >= 6),
            map(keys => String.fromCharCode(...keys)),
            tap(str => console.log('scanned: ' + str))
        );

        let sixDigits$ = scannerString$
            .pipe(
                map(str => str.match(/\d{6}/g)),
                filter(matches => matches && matches.length === 1),
                map(matches => matches[0])
            );

        this.subs.push(
            sixDigits$
                .subscribe(confNumber => {
                    this.registrantsGrid.filter(confNumber, 'confirmationNumber', 'equals');
                })
        );

        //subscribe to escape
        this.subs.push(
            keyCode$.pipe(filter(keyCode => keyCode === 27))
                .subscribe(() => this.reset())
        );
    }

    uploadExcel(event: any): void {
        const file = event.target?.files?.[0];
        if (file) {
            const formData = new FormData();
            formData.append('file', file);
            
            this._httpClient
                .post<any>(this.uploadUrl, formData)
                .pipe(finalize(() => this.excelFileUpload.clear()))
                .subscribe(response => {
                    if (response.success) {
                        this.notify.success(this.l('ImportRegistrantsProcessStart'));
                    } else if (response.error != null) {
                        this.notify.error(this.l('ImportRegistrantsUploadFailed'));
                    }
                });
        }
    }

    onUploadExcelError(): void {
        this.notify.error(this.l('ImportRegistrantsUploadFailed'));
    }

}
