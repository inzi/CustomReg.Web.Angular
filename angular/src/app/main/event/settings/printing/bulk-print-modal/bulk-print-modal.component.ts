import { Component, ViewChild, Injector, ElementRef, Output, EventEmitter, OnDestroy } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { RegistrantServiceProxy, BulkPrintDto, RegistrantConfirmationNumberDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { SelectPrinterComponent } from '@app/shared/common/select-printer/select-printer.component';
import { SelectedPrinterService } from '@app/shared/common/select-printer/selected-printer.service';
import { catchError, finalize } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { AppConsts } from '@shared/AppConsts';

@Component({
    selector: 'bulkPrintModal',
    templateUrl: './bulk-print-modal.component.html',
    styleUrls: ['./bulk-print-modal.component.css']
})
export class BulkPrintModalComponent extends AppComponentBase implements OnDestroy {

    @Output() modalSave = new EventEmitter();

    @ViewChild('modal') modal: ModalDirective;

    active = false;
    printmsg = '';
    printing = false;
    @ViewChild('tlPrintIFrameContainer') tlPrintIFrameContainer: ElementRef;

    loadingBatches = false;

    bulkPrintingBatches = 0;
    interval: any;

    @ViewChild('selectPrinter') selectPrinterComponent: SelectPrinterComponent;
    get selectedPrinter() { return this.selectPrinterComponent.selectedPrinter; }

    get selectedPrinterName() { return this.selectedPrinter && this._selectedPrinterService.displayName(this.selectedPrinter); }

    get isDarkMode(): boolean {
        return this.appSession.theme.baseSettings.layout.darkMode;
    }

    data = [];

    markAsVerified = false;

    constructor(
        injector: Injector,
        private _registrantAppService: RegistrantServiceProxy,
        private _selectedPrinterService: SelectedPrinterService
    ) {
        super(injector);

        this._selectedPrinterService.printerSelected$.subscribe(printer => {
            if (printer) {
                this.loadBatches(
                    this._selectedPrinterService.displayName(printer)
                );
            } else {
                this.bulkPrintingBatches = 0;
            }
        });
    }

    show(): void {
        this.active = true;
        this.modal.show();
    }

    onShown(): void {
        let printer = this._selectedPrinterService.getSelectedPrinter(this.event.id);
        if (printer) {
            this.loadBatches(
                this._selectedPrinterService.displayName(printer)
            );
        } else {
            this.bulkPrintingBatches = 0;
        }
    }

    close(): void {
        this.modal.hide();
        this.active = false;
    }

    ngOnDestroy() {
        this.stopPolling();
    }

    loadBatches(printerName: string) {
        this.loadingBatches = true;
        this._registrantAppService.getBulkPrintBatches(this.event.id, printerName)
            .pipe(finalize(() => this.loadingBatches = false))
            .subscribe(result => this.bulkPrintingBatches = result);
    }

    bulkPrint() {
        this.printing = true;
        this.bulkPrintingBatches = 0;

        this._registrantAppService.bulkPrint(this.event.id, new BulkPrintDto({
            registrants: this.data.map(d => RegistrantConfirmationNumberDto.fromJS(d)),
            printer: this.selectPrinterComponent.selectedPrinter,
            markAsVerified: this.markAsVerified
        }))
            .pipe(catchError(err => {
                this.printing = false;
                return throwError(err);
            }))
            .subscribe(batches => {
                this.bulkPrintingBatches = batches;
                this.startPolling();
            });
    }

    startPolling() {
        let printNext = () => {
            this.getNextPrintJob();
            if (this.bulkPrintingBatches <= 0) {
                this.stopPolling();
                this.bulkPrintingBatches = 0;
            }
        };

        this.printing = true;
        printNext();
        this.interval = setInterval(printNext, 30000); //30 sec
    }
    
    getNextPrintJob() {
        let printSuccess = () => {
            setTimeout(() => {
                if (!this.printmsg) {
                    let printerName = this._selectedPrinterService.displayName(this.selectedPrinter);
                    this.notify.success(this.l('PrintedTo{0}', printerName));
                } else {
                    this.notify.success(this.printmsg);
                }
                this.printmsg = '';
            }, 2500); //artificial timeout to simulate processing
        };

        if (this.selectedPrinter && this.selectedPrinter.networkPrinter) {
            let webPrintJobUrl = AppConsts.printingBaseUrl +
                '/WebPrintJob/Network?eventId=' + this.event.id + '&host=' + this.selectedPrinter.networkPrinter.host;
            let printerName = this._selectedPrinterService.displayName(this.selectedPrinter);
            if (this.selectedPrinter.networkPrinter.host != this.selectedPrinter.networkPrinter2.host) {
                webPrintJobUrl = webPrintJobUrl + '&host2=' + this.selectedPrinter.networkPrinter2.host;
                this.printmsg = this.l('PrintedTo{0}', printerName + ' & ' + this.selectedPrinter.networkPrinter2.host);
            }
            let iframe = document.createElement('iframe');
            iframe.src = 'tlprint:' + webPrintJobUrl;

            this.tlPrintIFrameContainer.nativeElement.appendChild(iframe);
            printSuccess();
        } else if (this.selectedPrinter &&
            this.selectedPrinter.windowsPrinter &&
            this.selectedPrinter.windowsPrinter.printerName.toLowerCase().startsWith('db') == false) {
            let webPrintJobUrl = AppConsts.printingBaseUrl +
                '/WebPrintJob/Windows?eventId=' + this.event.id + '&printerName=' + this.selectedPrinter.windowsPrinter.printerName;

            let iframe = document.createElement('iframe');
            iframe.src = 'tlprint:' + webPrintJobUrl;

            this.tlPrintIFrameContainer.nativeElement.appendChild(iframe);
            printSuccess();
        } else {
            printSuccess(); //if db printing
        }

        this.bulkPrintingBatches--;
    }

    pause() {
        this.stopPolling();
    }

    stopPolling() {
        clearInterval(this.interval);
        this.printing = false;
    }

    clearQueue() {
        this.message.confirm('Clear Queue?','', result => {
            if (result) {
                this.loadingBatches = true;
                this._registrantAppService.clearBulkPrintBatches(this.event.id, this.selectedPrinterName)
                    .pipe(finalize(() => this.loadingBatches = false))
                    .subscribe(() => this.bulkPrintingBatches = 0);

            }
        });
    }
}
