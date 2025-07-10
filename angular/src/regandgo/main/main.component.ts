import {
    Component,
    OnInit,
    Injector,
    Input,
    Renderer2,
    ViewChild,
    ElementRef,
    AfterViewInit,
    OnDestroy,
} from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AppComponentBase } from '@shared/common/app-component-base';
import {
    EventServiceProxy,
    RegistrantServiceProxy,
    EventListDto,
    EventOnsitePortalSettings,
    PrinterRouting,
    PostFormSubmissionResponseDto,
    FormType,
} from '@shared/service-proxies/service-proxies';

import swal from 'sweetalert2';

import { fromEvent, Subject, Observable, race, merge, Subscription } from 'rxjs';
import { finalize, debounceTime, pluck, map, filter, buffer, tap, delay, auditTime } from 'rxjs/operators';
import { SelectPrinterComponent } from '@app/shared/common/select-printer/select-printer.component';
import { AppConsts } from '@shared/AppConsts';
import * as _ from 'lodash';

@Component({
    selector: 'regandgo-main',
    templateUrl: './main.component.html',
    styleUrls: ['./main.component.css'],
})
export class RegAndGoMainComponent extends AppComponentBase implements OnInit, AfterViewInit, OnDestroy {
    // private scannedConfirmationNumber$ = this.scannedConfirmationNumber();
    private resetSubscription: Subscription;

    @ViewChild('selectPrinter', { static: false }) selectPrinterComponent: SelectPrinterComponent;
    @ViewChild('tlPrintIFrame', { static: false }) tlPrintIFrame: ElementRef;
    @ViewChild('customCssWrapper', { static: false }) customCssWrapper: ElementRef;
    @ViewChild('iframeContainer', { static: true }) iframeContainer: ElementRef;

    events: EventListDto[];
    settings: EventOnsitePortalSettings;
    eventId: number;
    regandgoStation: string = '';
    regandgoFormURL: string = '';

    loading = false;
    setupMode = true;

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
        private _registrantAppService: RegistrantServiceProxy,
        private renderer: Renderer2
    ) {
        super(injector);
    }

    get selectedPrinter() {
        return this.selectPrinterComponent.selectedPrinter;
    }

    // init the component
    ngOnInit() {
        let _this = this;
        this.settings = new EventOnsitePortalSettings();
        this.loading = true;
        this._eventAppService
            .getEvents(undefined, undefined, undefined, false, undefined, 40, 0)
            .pipe(finalize(() => (this.loading = false)))
            .subscribe((result) => {
                this.events = result.items;
            });

        window.addEventListener('message', this.handleMessage.bind(this), false);
    }

    ngAfterViewInit() {
        this.customCss = this.defaultCss;
        this.applyCustomCss();
        this.resetSubscription = null;
    }

    ngOnDestroy() {
        window.removeEventListener('message', this.handleMessage, false);
    }

    completeSetup() {
        this.loading = true;
        this.setupMode = false;
        this.setCustomCss();
        this._eventAppService
            .getForms(this.eventId)
            .pipe(finalize(() => (this.loading = false)))
            .subscribe((result) => {
                var forms = result.items;
                var regAndGoForm = forms.find(({ type }) => type === FormType.RegAndGo);
                if (regAndGoForm != null) {
                    this.regandgoFormURL = regAndGoForm.url;
                    this.reloadIframe();
                }
            });
    }

    // message handler for post form submission message from iFrame
    handleMessage(event: MessageEvent) {
        // Ensure the message is from a trusted source
        // if (event.origin !== 'https://example.com') {
        //   return;
        // }

        // Process the received message
        const { result } = event.data;
        if (event.data.canPrint) {
            event.data.confirmationNumbers.map((conf) => {
                this.printBadge(conf);
            });
        }
    }

    reloadIframe() {
        // Remove the iframe
        // this.renderer.removeChild(this.iframeContainer.nativeElement, this.iframeElement.nativeElement);

        const childElements = this.iframeContainer.nativeElement.childNodes;
        for (let child of childElements) {
            this.renderer.removeChild(this.iframeContainer.nativeElement, child);
        }

        // Recreate the iframe
        const newIframe = this.renderer.createElement('iframe');
        this.renderer.setAttribute(newIframe, 'src', this.regandgoFormURL);
        this.renderer.setAttribute(newIframe, 'class', 'iframe_registration');
        this.renderer.setAttribute(newIframe, 'title', 'Event Reg & Go Form');
        this.renderer.setAttribute(newIframe, 'width', '100%');
        this.renderer.setAttribute(newIframe, 'height', '100%');
        this.renderer.appendChild(this.iframeContainer.nativeElement, newIframe);
    }

    /// feedback
    showPrintSuccess() {
        console.log('showPrintSuccess');
        setTimeout(() => {
            //spin for responsiveness
            // swal.fire({
            //     text: this.successMessage,
            //     timer: 10000,
            //     type: 'success',
            // });
            this.reloadIframe();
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
                type: 'error',
            });
        }
    }

    printBadge(confirmationNumber) {
        let isNumeric = +(parseInt(confirmationNumber, 10) > 0);
        let _selectedPrinter = this.selectedPrinter;

        if (isNumeric) {
            this.loading = true;
            this._registrantAppService
                .selfCheckin(this.eventId, this.selectedPrinter, confirmationNumber)
                .pipe(finalize(() => (this.loading = false)))
                .subscribe((errorMessage) => {
                    this.processCheckin(errorMessage);
                });
        } else {
            swal.fire({
                text: 'Not a Valid Confirmation Number: ' + confirmationNumber,
                timer: 10000,
                type: 'error',
            });
        }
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
        return 'checkin-custom-css-for-' + eventId;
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
}
