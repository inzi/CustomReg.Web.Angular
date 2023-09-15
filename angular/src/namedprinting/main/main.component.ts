// https://angular.io/guide/dynamic-component-loader
// https://stackblitz.com/run?file=src%2Fapp%2Fad-banner.component.ts



import {
    Component, OnInit, Injector, Input, ViewChild, ViewChildren, ElementRef, AfterViewInit, QueryList, ContentChildren
} from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AppComponentBase } from '@shared/common/app-component-base';
//import { EventServiceProxy, RegistrantServiceProxy, EventListDto, PrinterRouting, NamedPrinterDto, NamedPrintingServiceProxy } from '@shared/service-proxies/service-proxies';
import { EventServiceProxy, RegistrantServiceProxy, EventListDto, NamedPrinterDto, NamedPrintingServiceProxy, NamedPrintingGetJobsInput, NamedPrintingRenderResult } from '@shared/service-proxies/service-proxies';

import swal from 'sweetalert2';

import { fromEvent, Subject, Observable, race } from 'rxjs';
import { finalize, merge, debounceTime, pluck, map, filter, buffer, tap, delay, auditTime } from 'rxjs/operators';
// import { SelectPrinterComponent } from '@app/shared/common/select-printer/select-printer.component';
// import { SelectedPrinterService } from '@app/shared/common/select-printer/selected-printer.service';
// import { SelectPrinterMultiComponent } from './select-printer-multi.component';
import { AppConsts } from '@shared/AppConsts';
import * as _ from 'lodash';
// import { NamedPrintingComponent } from 'namedprinting/namedprinting.component';

// import { ControlFactoryDirective } from '../control-factory-directive/control-factory.directive';
import { HttpClient, HttpHeaders, HttpRequest } from '@angular/common/http';
import { NamedPrinterComponent } from '../../app/shared/common/namedprinter/namedprinter.component';
import { queue } from 'jquery';
import { result } from 'lodash';

@Component({
    selector: 'namedprinting-main',
    templateUrl: './main.component.html',
    styleUrls: ['./main.component.css']
})
export class NamedPrintingMainComponent extends AppComponentBase implements OnInit, AfterViewInit {


    constructor(
        injector: Injector,
        private _route: ActivatedRoute,
        private _eventAppService: EventServiceProxy,
        private _namedPrintingAppService: NamedPrintingServiceProxy,
        private _httpClient: HttpClient,
    ) {
        super(injector);
    }

    events: EventListDto[];

    namedprinters: NamedPrinterDto[];
    queuedprinters: NamedPrinterDto[];

    eventId: number = 0;

    loading = false;
    setupMode = true;
    printingEnabled = false;

    printInterval = 10;

    @ViewChildren('namedPrinter') namedPrinterComponents: QueryList<NamedPrinterComponent>;

    defaultCss = `body {
        /* example of a gradient with a background image  */
        background: url('/assets/common/images/show-logo-example.png') right bottom no-repeat, linear-gradient(to right, #757f9a, #d7dde8);
        }`;
    customCss = this.defaultCss;
    @ViewChild('customCssWrapper', { static: false }) customCssWrapper: ElementRef;

    @ViewChild('tlPrintIFrame', { static: false }) tlPrintIFrame: ElementRef;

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
        this.queuedprinters = [];
    }

    ngAfterViewInit() {
        this.customCss = this.defaultCss;
        this.applyCustomCss();

    }

    completeSetup() {
        this.setupMode = false;
        this.setCustomCss();
        this.getNamedPrintersForEventId();
    }

    getNamedPrintersForEventId() {

        this.loading = true;

        this._namedPrintingAppService.getAllForEvent(this.eventId)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                this.namedprinters = result; //.items;
            })
    }

    addNamedPrinter() {
        let _newNamedPrinter = new NamedPrinterDto();
        _newNamedPrinter.id = '';
        _newNamedPrinter.namedPrinterName = '';
        _newNamedPrinter.namedPrinterGroup = '';
        this.namedprinters.push(_newNamedPrinter);

    }

    deleteNamedPrinter(i: number) {
        this.namedprinters.splice(i, 1);
    }

    queueNamedPrinter(i: number) {
        let _onp = this.namedprinters[i];
        let _qnp = this.queuedprinters.find(x => x.id == _onp.id);
        if (_qnp == undefined) {
            let _np = new NamedPrinterDto(JSON.parse(JSON.stringify(_onp)));
            this.queuedprinters.push(_np)
        }
    }

    setNamedPrinterid(index: number, _np: NamedPrinterDto){
        this.namedprinters[index] = _np;
    }

    isqueued(i: number) {
        let _onp = this.namedprinters[i];
        let _qnp = this.queuedprinters.find(x => x.id == _onp.id);
        return (_qnp != undefined);
    }

    dequeueNamedPrinter(i: number) {
        this.queuedprinters.splice(i, 1);

    }
    togglePrinting() {
        this.printingEnabled = !this.printingEnabled;
        this.pollForPrintJob();
    }


    // named printer polling flow
    // Combile a request
    // Instruct print engine to render, get back the result to possibly calculate how long to timout before running again
    // instruct the tlPrintIFrame to get the completed job by its id
    // TODO - have the print manager delete the print jobs from the database after being sent to tlPrintIFrame

    pollForPrintJob(): void {

        let _genPostUrl = AppConsts.printingBaseUrl +
            '/WebPrintJob/GenerateNamedPrintJobs';

        let _printJobGettUrl = AppConsts.printingBaseUrl +
            '/WebPrintJob/NamedPrint';

        const httpOptions = {
            headers: new HttpHeaders({
                'Content-Type': 'application/json',
                'Accept': '*/*'
            }),

        };

        const _deplayPerPrint = 200;

        // const headers = new Headers(
        //     {
        //         'Content-Type': 'application/json'
        //     });


        let queueJob = (delay=0) => {
            var _timeout = (this.printInterval * 1000) + delay;
            console.log('getting jobs in ' + _timeout + ' seconds');

            setTimeout(() => {
                getjobs();
            }, _timeout);
        };

        let printSuccess = () => {
            // setTimeout(() => {
            //     this.registrant.verified = true;
            //     this.registrant.status = RegistrantStatus.Verified;

            //     this.printing = false;
            //     this.onPrinted.emit(this.registrant);
            //     if (!this.printmsg) {
            //         let printerName = this._selectedPrinterService.displayName(this.selectedPrinter);
            //         this.notify.success(this.l('PrintedTo{0}', printerName));
            //     }
            //     else {
            //         this.notify.success(this.printmsg);
            //     }
            //     this.printmsg = '';

            // }, 2500); //artificial timeout to simulate processing
        };

        let buildPrintInput = () => {
            console.log('buildPrintInput');

            let _npinput = new NamedPrintingGetJobsInput();
            // todo add group, and if we're printing a group, don't worry about ids of queued printers
            var _namedprinternames = this.queuedprinters.map(qp => qp.namedPrinterName);
            _npinput.namedPrinterNames = _namedprinternames;
            _npinput.namedPrinterGroup = '';
            _npinput.eventId = this.eventId;

            const _body = JSON.stringify(_npinput);
            console.log(_genPostUrl);
            console.log(_body);
            var _NamedPrintingRenderResult = new NamedPrintingRenderResult();
            this._httpClient.post<NamedPrintingRenderResult>(_genPostUrl, _body, httpOptions,)
                .pipe(finalize(() => {
                    var _count =_NamedPrintingRenderResult.count;
                    if ((_count==undefined) || (isNaN(_count)==true)) {
                        _count = 0;
                    }
                    var delay = (_count * _deplayPerPrint) + _deplayPerPrint
                    if (_count < 1) {
                        setTimout(delay);
                    }
                    else {
                        getPrintJob(_NamedPrintingRenderResult.jobId, delay);
                    }

                }))
                .subscribe(response => {
                    console.log(response);
                    _NamedPrintingRenderResult = new NamedPrintingRenderResult(response);
                    var y = 0;
                });

        }

        let getPrintJob = (jobid:string, delay=0) => {
            this.tlPrintIFrame.nativeElement.src = '';
            let webPrintJobUrl = _printJobGettUrl + '?jobId=' + jobid;
            this.tlPrintIFrame.nativeElement.src = 'tlprint:' + webPrintJobUrl;
            setTimout(delay);
        }

        let setTimout = (delay=0) => {
            console.log('setTimout');

            if (this.printingEnabled) {
                queueJob(delay);
            };
        };

        let getjobs = () => {
            console.log('getjobs');
            buildPrintInput();

        };

        getjobs();

    }








    private getgetCustomCssKeyrStorageKey(eventId: number) { return 'namedprinting-custom-css-for-' + eventId; }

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


