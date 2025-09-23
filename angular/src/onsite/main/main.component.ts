import { Component, OnInit, Injector, Input, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AppComponentBase } from '@shared/common/app-component-base';
import {
    EventServiceProxy,
    RegistrantServiceProxy,
    EventListDto,
    PrinterRouting,
    EventOnsitePortalSettings,
} from '@shared/service-proxies/service-proxies';

import swal from 'sweetalert2';

import { fromEvent, Subject, Observable, race, merge, Subscription } from 'rxjs';
import { finalize, debounceTime, pluck, map, filter, buffer, tap, delay, auditTime } from 'rxjs/operators';
import { QRCodeScannerComponent } from '@app/shared/common/qrcode-scanner/qrcode-scanner.component';
import { SelectPrinterComponent } from '@app/shared/common/select-printer/select-printer.component';
import { AppConsts } from '@shared/AppConsts';
import * as _ from 'lodash';

@Component({
    selector: 'onsite-main',
    templateUrl: './main.component.html',
    styleUrls: ['./main.component.css'],
})
export class OnsiteMainComponent extends AppComponentBase implements OnInit, AfterViewInit {
    private scannedConfirmationNumber$ = this.scannedConfirmationNumber();
    private resetSubscription: Subscription;

    @ViewChild('selectPrinter', { static: false }) selectPrinterComponent: SelectPrinterComponent;
    @ViewChild('tlPrintIFrame', { static: false }) tlPrintIFrame: ElementRef;
    @ViewChild('customCssWrapper', { static: false }) customCssWrapper: ElementRef;
    @ViewChild('firstNameInput', { static: false }) firstNameInput: ElementRef;
    @ViewChild('lastNameInput', { static: false }) lastNameInput: ElementRef;
    @ViewChild('confirmationNumberInput', { static: false }) confirmationNumberInput: ElementRef;
    @ViewChild('emailAddressInput', { static: false }) emailAddressInput: ElementRef;
    @ViewChild('qrCodeScanner', { static: false }) qrCodeScanner: QRCodeScannerComponent;

    events: EventListDto[];
    settings: EventOnsitePortalSettings;
    eventId: number;

    loading = false;
    setupMode = true;
    scannerEnabled = true;
    qrScannerEnabled = false;
    nameLookupEnabled = true;
    emailLookupEnabled = true;
    confirmationNumberLookupEnabled = true;
    parseInformaQRCode = false;

    successMessage = 'Printed';
    notFoundMessage = 'Not Found';
    customGreeting = 'Welcome';

    defaultCss = `body {
        /* example of a gradient with a background image  */
         linear-gradient(to right, #757f9a, #d7dde8);
        }`;
    customCss = this.defaultCss;

    constructor(
        injector: Injector,
        private _route: ActivatedRoute,
        private _eventAppService: EventServiceProxy,
        private _registrantAppService: RegistrantServiceProxy
    ) {
        super(injector);
    }

    get selectedPrinter() {
        return this.selectPrinterComponent.selectedPrinter;
    }

    get firstName() {
        return this.name.get('firstName');
    }
    get lastName() {
        return this.name.get('lastName');
    }
    name = new FormGroup({
        firstName: new FormControl('', Validators.required),
        lastName: new FormControl('', Validators.required),
    });

    emailform = new FormGroup({
        emailAddress: new FormControl('', [Validators.required, Validators.email]),
    });
    get emailAddress() {
        return this.emailform.get('emailAddress');
    }

    confirmationNumberForm = new FormGroup({
        confirmationNumber: new FormControl('', [Validators.required, Validators.minLength(6)]),
    });
    get confirmationNumber() {
        return this.confirmationNumberForm.get('confirmationNumber');
    }

    // init the component
    ngOnInit() {
        this.settings = new EventOnsitePortalSettings();
        this.loading = true;
        this._eventAppService
            .getEvents(undefined, undefined, undefined, false, undefined, 40, 0)
            .pipe(finalize(() => (this.loading = false)))
            .subscribe((result) => {
                this.events = result.items;
            });

        this.scannedConfirmationNumber$.subscribe((num) => {
            //take focus off of inputs to prevent enter keystroke from scanner from pressing enter and also sumbitting these forms
            if (this.firstNameInput) {
                this.firstNameInput.nativeElement.blur();
            }
            if (this.lastNameInput) {
                this.lastNameInput.nativeElement.blur();
            }
            if (this.confirmationNumberInput) {
                this.confirmationNumberInput.nativeElement.blur();
            }

            this.printBadge(num.toString());
        });

        this.setupResetAfterTimeperiod();
    }

    ngAfterViewInit() {
        this.customCss = this.defaultCss;
        this.applyCustomCss();
        this.resetSubscription = null;
    }

    completeSetup() {
        this.setupMode = false;
        this.setCustomCss();
    }

    handleQrCodeScan(qrcode: string) {
        let matches: RegExpMatchArray;
        if (!this.parseInformaQRCode) {
            matches = qrcode.match(/\d{6}/g);
        } else {
            matches = qrcode.match(/\d{10}/g);
        }
        if (matches && matches.length == 1) {
            this.printBadge(matches[0]);
        }
    }
    /// feedback
    showPrintSuccess() {
        console.log('showPrintSuccess');
        setTimeout(() => {
            //spin for responsiveness
            swal.fire({
                text: this.successMessage,
                timer: 10000,
                icon: 'success',
            });
            this.resetValues();
        }, 2500);
    }
    processCheckin(errorMessage) {
        console.log('processing checkin', errorMessage);
        if (!errorMessage) {
            this.pollForPrintJob();
            this.showPrintSuccess();
        } else {
            swal.fire({
                text: errorMessage,
                timer: 10000,
                icon: 'error',
            });
        }
    }

    printBadge(confirmationNumber) {
        let isNumeric = +(parseInt(confirmationNumber, 10) > 0);
        let _selectedPrinter = this.selectedPrinter;

        if (isNumeric) {
            this.loading = true;
            this._registrantAppService
                .selfCheckin(this.eventId, confirmationNumber, this.selectedPrinter)
                .pipe(finalize(() => (this.loading = false)))
                .subscribe((errorMessage) => {
                    this.processCheckin(errorMessage);
                });
        } else {
            swal.fire({
                text: 'Not a Valid Confirmation Number: ' + confirmationNumber,
                timer: 10000,
                icon: 'error',
            });
        }
    }

    lookupbyname(firstName: string, lastName: string) {
        this.loading = true;
        let _selectedPrinter = this.selectedPrinter;

        this._registrantAppService
            .selfCheckinByName(this.eventId, firstName, lastName, this.selectedPrinter)
            .pipe(finalize(() => (this.loading = false)))
            .subscribe((errorMessage) => {
                this.processCheckin(errorMessage);
            });
    }

    lookupbyemail(emailAddress: string) {
        this.loading = true;
        let _selectedPrinter = this.selectedPrinter;
        this._registrantAppService
            .selfCheckinByEmail(this.eventId, this.selectedPrinter, emailAddress)
            .pipe(finalize(() => (this.loading = false)))
            .subscribe((errorMessage) => {
                this.processCheckin(errorMessage);
            });
    }

    scannedConfirmationNumber(): Observable<number> {
        //https://hackernoon.com/using-observables-to-make-our-app-work-with-barcode-scanners-e8a673fba625

        let MAX_INTERVAL_BETWEEN_EVENTS_IN_MS = 50;

        let keyCode$ = fromEvent(document, 'keypress').pipe(
            pluck('keyCode'),
            map((x) => +x)
        ); //+ converts to number

        let scannerString$ = keyCode$.pipe(
            buffer(keyCode$.pipe(debounceTime(MAX_INTERVAL_BETWEEN_EVENTS_IN_MS))),
            filter((keys) => keys.length >= 6),
            map((keys) => String.fromCharCode(...keys)),
            tap((str) => console.log('scanned: ' + str))
        );

        return scannerString$.pipe(
            map((str) => str.match(/\d{6}/g)), //six digits
            filter((matches) => matches && matches.length === 1), //one match only
            map((matches) => +matches[0])
        );
    }

    ///printing
    pollForPrintJob(): void {
        console.log('waiting for print job...');
        if (this.selectedPrinter && this.selectedPrinter.namedPrinter) {
            return;
        }
        let webPrintJobUrl = '';
        if (this.selectedPrinter && this.selectedPrinter.networkPrinter) {
            webPrintJobUrl =
                AppConsts.printingBaseUrl +
                '/WebPrintJob/Network?eventId=' +
                this.eventId +
                '&host=' +
                this.selectedPrinter.networkPrinter.host;
            if (this.selectedPrinter.networkPrinter.host != this.selectedPrinter.networkPrinter2.host) {
                webPrintJobUrl = webPrintJobUrl + '&host2=' + this.selectedPrinter.networkPrinter2.host;
            }
        } else if (
            this.selectedPrinter &&
            this.selectedPrinter.windowsPrinter &&
            this.selectedPrinter.windowsPrinter.printerName.toLowerCase().startsWith('db') == false
        ) {
            webPrintJobUrl =
                AppConsts.printingBaseUrl +
                '/WebPrintJob/Windows?eventId=' +
                this.eventId +
                '&printerName=' +
                this.selectedPrinter.windowsPrinter.printerName;
        }

        if (!webPrintJobUrl) {
            return;
        }
        this.tlPrintIFrame.nativeElement.src = 'tlprint:' + webPrintJobUrl;
    }

    ///custom css
    private getgetCustomCssKeyrStorageKey(eventId: number) {
        return 'onsite-custom-css-for-' + eventId;
    }
    getCustomCss() {
        this.customCss = localStorage.getItem(this.getgetCustomCssKeyrStorageKey(this.eventId)) || this.defaultCss;
    }
    setCustomCss() {
        if (this.customCss.localeCompare(this.defaultCss) === 0) {
            localStorage.removeItem(this.getgetCustomCssKeyrStorageKey(this.eventId));
        } else {
            localStorage.setItem(this.getgetCustomCssKeyrStorageKey(this.eventId), this.customCss);
        }
    }
    applyCustomCss() {
        this.customCssWrapper.nativeElement.innerHTML = '<style type="text/css">' + this.customCss + '</style>';
    }

    // timout and reset form

    resetAfterTimeperiod(timeoutms): Subscription {
        const events = ['mousemove', 'keydown'];
        const eventObservables = events.map((event) => fromEvent(document, event));
        const formObservables = [
            this.confirmationNumber.valueChanges,
            this.name.valueChanges,
            this.emailform.valueChanges,
        ];
        return merge(...eventObservables, ...formObservables)
            .pipe(debounceTime(timeoutms)) // adjust the time as needed
            .subscribe(() => this.reset());
    }

    setupResetAfterTimeperiod(timeoutms = 10000) {
        // Unsubscribe from the previous subscription if it exists
        if (this.resetSubscription) {
            this.resetSubscription.unsubscribe();
        }

        // Set up a new subscription
        this.resetSubscription = this.resetAfterTimeperiod(timeoutms);
    }

    resetValues() {
        this.confirmationNumberForm.reset();
        this.name.reset();
        this.emailform.reset();
    }

    reset() {
        this.resetValues();
        this.loading = false;
        if (this.firstNameInput) {
            this.firstNameInput.nativeElement.focus();
        } else if (this.emailLookupEnabled) {
            this.emailAddressInput.nativeElement.focus();
        } else if (this.confirmationNumberInput) {
            this.confirmationNumberInput.nativeElement.focus();
        }
    }
}
