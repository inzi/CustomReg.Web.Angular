import { Component, OnInit, Injector, Input, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AppComponentBase } from '@shared/common/app-component-base';
import { EventServiceProxy, RegistrantServiceProxy, EventListDto, PrinterRouting } from '@shared/service-proxies/service-proxies';

import swal from 'sweetalert2';

import { fromEvent, Subject, Observable, race } from 'rxjs';
import { finalize, merge, debounceTime, pluck, map, filter, buffer, tap, delay, auditTime } from 'rxjs/operators';
import { SelectPrinterComponent } from '@app/shared/common/select-printer/select-printer.component';
import { AppConsts } from '@shared/AppConsts';
import * as _ from 'lodash';

@Component({
    selector: 'onsite-main',
    templateUrl: './main.component.html',
    styleUrls: ['./main.component.css']
})
export class OnsiteMainComponent extends AppComponentBase implements OnInit, AfterViewInit {

    private scannedConfirmationNumber$ = this.scannedConfirmationNumber();

    constructor(
        injector: Injector,
        private _route: ActivatedRoute,
        private _eventAppService: EventServiceProxy,
        private _registrantAppService: RegistrantServiceProxy
    ) {
        super(injector);
    }

    events: EventListDto[];

    eventId: number;

    loading = false;
    setupMode = true;

    scannerEnabled = true;
    nameLookupEnabled = true;

    successMessage = 'Printed';

    @ViewChild('selectPrinter', { static: false }) selectPrinterComponent: SelectPrinterComponent;
    get selectedPrinter() { return this.selectPrinterComponent.selectedPrinter; }

    name = new FormGroup({
        firstName: new FormControl('', Validators.required),
        lastName: new FormControl('', Validators.required),
    });
    get firstName() { return this.name.get('firstName'); }
    get lastName() { return this.name.get('lastName'); }

    confirmationNumber = new FormControl('', [Validators.required, Validators.minLength(6)]);

    @ViewChild('tlPrintIFrame', { static: false }) tlPrintIFrame: ElementRef;

    defaultCss = `body {
        /* example of a gradient with a background image  */
        background: url('/assets/common/images/show-logo-example.png') right bottom no-repeat, linear-gradient(to right, #757f9a, #d7dde8);
        }`;
    customCss = this.defaultCss;
    @ViewChild('customCssWrapper', { static: false }) customCssWrapper: ElementRef;

    ngOnInit() {
        this._route
            .params
            .subscribe(params => {
                //var id = params['eventId'];
            });

        this.loading = true;
        this._eventAppService.getEvents(undefined, undefined, undefined, false, undefined, 40, 0)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                this.events = result.items;
            });

        this.resetAfterTimeperiod();
        this.scannedConfirmationNumber$.subscribe(num => {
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

            this.printBadge(num);
        });
    }

    ngAfterViewInit() {
        this.customCss = this.defaultCss;
        this.applyCustomCss();
    }

    completeSetup() {
        this.setupMode = false;
        this.setCustomCss();
    }

    printBadge(confirmationNumber) {
        let isNumeric = +confirmationNumber > 0;
        if (isNumeric) {
            this.loading = true;
            this._registrantAppService.selfCheckin(this.eventId, this.selectedPrinter, confirmationNumber)
                .pipe(finalize(() => this.loading = false))
                .subscribe(errorMessage => {
                    if (!errorMessage) {
                        this.pollForPrintJob();
                        setTimeout(() => { //spin for responsiveness
                            swal.fire({
                                text: this.successMessage,
                                timer: 10000,
                                type: 'success'
                            });
                            this.resetValues();
                        }, 2500);
                    } else {
                        swal.fire({
                            text: errorMessage,
                            timer: 10000,
                            type: 'error'
                        });
                    }
                });
        } else {
            swal.fire({
                text: "Not a Valid Confirmation Number: " + confirmationNumber,
                timer: 10000,
                type: 'error'
            });
        }

    }

    lookup(firstName: string, lastName: string) {
        this.loading = true;
        this._registrantAppService.selfCheckinByName(this.eventId, this.selectedPrinter, firstName, lastName)
            .pipe(finalize(() => this.loading = false))
            .subscribe(errorMessage => {
                if (!errorMessage) {
                    this.pollForPrintJob();
                    setTimeout(() => { //spin for responsiveness
                        swal.fire({
                            text: 'Printed',
                            timer: 10000,
                            type: 'success'
                        });
                        this.resetValues();
                    }, 2500);
                } else {
                    swal.fire({
                        text: errorMessage,
                        timer: 10000,
                        type: 'error'
                    });
                }
            });
    }

    @ViewChild('firstNameInput', { static: false }) firstNameInput: ElementRef;
    @ViewChild('lastNameInput', { static: false }) lastNameInput: ElementRef;
    @ViewChild('confirmationNumberInput', { static: false }) confirmationNumberInput: ElementRef;

    resetAfterTimeperiod() {
        this.confirmationNumber.valueChanges
            .pipe(
                merge(this.name.valueChanges),
                debounceTime(10000)
            )
            .subscribe(() => this.reset());
    }
    resetValues() {
        this.confirmationNumber.reset();
        this.name.reset();
    }
    reset() {
        this.resetValues();
        this.loading = false;
        if (this.firstNameInput) {
            this.firstNameInput.nativeElement.focus();
        } else if (this.confirmationNumberInput) {
            this.confirmationNumberInput.nativeElement.focus();
        }
    }

    scannedConfirmationNumber(): Observable<number> {
        //https://hackernoon.com/using-observables-to-make-our-app-work-with-barcode-scanners-e8a673fba625

        let MAX_INTERVAL_BETWEEN_EVENTS_IN_MS = 50;

        let keyCode$ = fromEvent(document, 'keypress')
            .pipe(
                pluck('keyCode'),
                map(x => +x)
            ); //+ converts to number

        let scannerString$ = keyCode$.pipe(
            buffer(keyCode$.pipe(debounceTime(MAX_INTERVAL_BETWEEN_EVENTS_IN_MS))),
            filter(keys => keys.length >= 6),
            map(keys => String.fromCharCode(...keys)),
            tap(str => console.log('scanned: ' + str))
        );

        return scannerString$
            .pipe(
                map(str => str.match(/\d{6}/g)), //six digits
                filter(matches => matches && matches.length === 1), //one match only
                map(matches => +matches[0])
            );
    }

    pollForPrintJob(): void {
        if (this.selectedPrinter && this.selectedPrinter.networkPrinter) {
            let webPrintJobUrl = AppConsts.printingBaseUrl +
                '/WebPrintJob/Network?eventId=' + this.eventId + '&host=' + this.selectedPrinter.networkPrinter.host;
            if (this.selectedPrinter.networkPrinter.host != this.selectedPrinter.networkPrinter2.host) {
                webPrintJobUrl = webPrintJobUrl + '&host2=' + this.selectedPrinter.networkPrinter2.host;
            }
            this.tlPrintIFrame.nativeElement.src = 'tlprint:' + webPrintJobUrl;
        } else if (this.selectedPrinter &&
            this.selectedPrinter.windowsPrinter &&
            this.selectedPrinter.windowsPrinter.printerName.toLowerCase().startsWith('db') == false) {
            let webPrintJobUrl = AppConsts.printingBaseUrl +
                '/WebPrintJob/Windows?eventId=' + this.eventId + '&printerName=' + this.selectedPrinter.windowsPrinter.printerName;

            this.tlPrintIFrame.nativeElement.src = 'tlprint:' + webPrintJobUrl;
        }
    }


    private getgetCustomCssKeyrStorageKey(eventId: number) { return 'onsite-custom-css-for-' + eventId; }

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

}
