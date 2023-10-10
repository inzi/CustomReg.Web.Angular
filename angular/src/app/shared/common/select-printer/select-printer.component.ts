import { Component, OnChanges, Injector, ViewChild, TemplateRef, Input } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { PrinterRouting, NetworkPrinter, WindowsPrinter } from '@shared/service-proxies/service-proxies';
import { SelectedPrinterService } from './selected-printer.service';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { AppConsts } from '@shared/AppConsts';
import { NamedPrinterDto, NamedPrinterBase } from '@shared/service-proxies/service-proxies';

@Component({
    selector: 'app-select-printer',
    templateUrl: './select-printer.component.html',
    styleUrls: ['./select-printer.component.css']
})
export class SelectPrinterComponent extends AppComponentBase implements OnChanges {

    @Input() eventId = 1;

    @ViewChild('printerModal', { static: false }) printerModal: TemplateRef<any>;
    printerModalRef: BsModalRef;

    selectedPrinter: PrinterRouting;

    availableNamedPrinters: NamedPrinterDto[];
    selectedNamedPrinter: NamedPrinterDto;

    tlClientPrintUrl = AppConsts.printingBaseUrl + '/Downloads/CustomRegClientPrint-win.exe';

    advancedSettingsEnabled = false;

    networkPrinterForm = new FormGroup({
        host: new FormControl('192.168.', [
            Validators.required,
            Validators.pattern('^((25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$')]),
        port: new FormControl('6101', [
            Validators.required,
            Validators.min(1)]),
        host2: new FormControl('192.168.', [
            Validators.required,
            Validators.pattern('^((25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$')]),
        port2: new FormControl('6101', [
            Validators.required,
            Validators.min(1)]),
        dpi: new FormControl(300, [
            Validators.required,
            Validators.min(1)]),
        dpI2: new FormControl(300, [
            Validators.required,
            Validators.min(1)]),            
        language: new FormControl('ZPL', [
            Validators.required
        ]),
        orientation: new FormControl('Portrait', [
            Validators.required
        ]),
        asImage: new FormControl(false,[]),
        asImageDPI: new FormControl('203',[]),
        asImage2: new FormControl(false,[]),
        asImageDPI2: new FormControl('203',[])
    });
    get networkDpi() { return this.networkPrinterForm.get('dpi'); }
    get networkDpi2() { return this.networkPrinterForm.get('dpI2'); }
    get host() { return this.networkPrinterForm.get('host'); }
    get port() { return this.networkPrinterForm.get('port'); }
    get host2() { return this.networkPrinterForm.get('host2'); }
    get port2() { return this.networkPrinterForm.get('port2'); }
    get asImage() { return this.networkPrinterForm.get('asImage'); }
    get asImageDPI() { return this.networkPrinterForm.get('asImageDPI'); }
    get asImage2() { return this.networkPrinterForm.get('asImage2'); }
    get asImageDPI2() { return this.networkPrinterForm.get('asImageDPI2'); }

    windowsPrinterForm = new FormGroup({
        printerName: new FormControl('', [
            Validators.required
        ]),
        dpi: new FormControl(300, [
            Validators.required,
            Validators.min(1)]),
        language: new FormControl('ZPL', [
            Validators.required
        ]),
        orientation: new FormControl('Portrait', [
            Validators.required
        ]),
        asImageWin: new FormControl(false,[]),
        asImageDPIWin: new FormControl('203',[])
    });
    get windowsDpi() {return this.windowsPrinterForm.get('dpi')};
    get printerName() { return this.windowsPrinterForm.get('printerName'); }
    get asImageWin() { return this.windowsPrinterForm.get('asImageWin'); }
    get asImageDPIWin() { return this.windowsPrinterForm.get('asImageDPIWin'); }

    namedPrinterForm = new FormGroup({
        namedPrinterName: new FormControl('',[
            Validators.required
        ]),
    });

    get namedPrinterName() {return this.namedPrinterForm.get('namedPrinterName')};

    constructor(
        injector: Injector,
        private modalService: BsModalService,
        private _selectedPrinterService: SelectedPrinterService,
    ) {
        super(injector);
    }

    get checkThis() {

        return false;
    }

    ngOnChanges() {
        this.selectedPrinter = this._selectedPrinterService.getSelectedPrinter(this.eventId);
    }

    openPrinterModal() {
        this.printerModalRef = this.modalService.show(this.printerModal);
        this.printerModalRef.setClass('modal-lg');
    }

    getNamedPrinterList() {
            this._selectedPrinterService.getAllNamedPrintersForEvent(this.eventId)
            .subscribe(result => {
                this.availableNamedPrinters = result;
            });
    }

    // Printers
    selectNamedPrinter(npindex = -1) {
        let printer = new PrinterRouting({
            nowhere: false,
            windowsPrinter: undefined,
            namedPrinter: this.availableNamedPrinters[npindex],
            networkPrinter: undefined,
            networkPrinter2: undefined,
            dpi: 300,
            dpI2: 300,
            language: 'ZPL',
            orientation: 'Portrait'
        });
        this._selectedPrinterService.selectPrinter(this.eventId, printer);
        this.selectedPrinter = this._selectedPrinterService.getSelectedPrinter(this.eventId);
        this.printerModalRef.hide();
        this.notify.success('Named Printer ' + this.availableNamedPrinters[npindex].namedPrinterName + ' Selected');
    };

    selectNetworkPrinter() {
        let printer = new PrinterRouting({
            nowhere: false,
            windowsPrinter: undefined,
            namedPrinter: undefined,
            networkPrinter: new NetworkPrinter({
                host: this.host.value,
                port: parseInt(this.port.value),
                asImage: this.asImage.value,
                asImageDPI: parseInt(this.asImageDPI.value)
            }),
            networkPrinter2: new NetworkPrinter({
                host: this.host2.value,
                port: parseInt(this.port2.value),
                asImage: this.asImage2.value,
                asImageDPI: parseInt(this.asImageDPI2.value)
            }),
            dpi: this.networkDpi.value,
            dpI2: this.networkDpi2.value,
            language: 'ZPL',
            orientation: 'Portrait'
        });
    
        this._selectedPrinterService.selectPrinter(this.eventId, printer);
        this.selectedPrinter = this._selectedPrinterService.getSelectedPrinter(this.eventId);
        this.printerModalRef.hide();
        this.notify.success('Printer Selected');
    }

    selectWindowsPrinter() {
        let printer = new PrinterRouting({
            nowhere: false,
            namedPrinter: undefined,
            windowsPrinter: new WindowsPrinter({
                printerName: this.printerName.value,
                asImage: this.asImageWin.value,
                asImageDPI: parseInt(this.asImageDPIWin.value)
            }),
            networkPrinter: undefined,
            networkPrinter2: undefined,
            dpi: this.windowsDpi.value,
            dpI2: this.windowsDpi.value,
            language: 'ZPL',
            orientation: 'Portrait'
        });
        this._selectedPrinterService.selectPrinter(this.eventId, printer);
        this.selectedPrinter = this._selectedPrinterService.getSelectedPrinter(this.eventId);
        this.printerModalRef.hide();
        this.notify.success('Printer Selected');
    }

    selectNowhere() {
        let printer = new PrinterRouting({
            nowhere: true,
            namedPrinter: undefined,
            windowsPrinter: undefined,
            networkPrinter: undefined,
            networkPrinter2: undefined,
            dpi: 0,
            dpI2: 0,
            language: '',
            orientation: ''
        });
        this._selectedPrinterService.selectPrinter(this.eventId, printer);
        this.selectedPrinter = this._selectedPrinterService.getSelectedPrinter(this.eventId);
        this.printerModalRef.hide();
        this.notify.success('Printing to Nowhere');
    }

    //TODO fix error
    public clearPrinter() {
        // this.message.confirm(
        //     this.l('ChangePrinter') + '?',
        //     isConfirmed => {
        //         if (isConfirmed) {
        //             this._selectedPrinterService.selectPrinter(this.eventId, null);
        //             this.selectedPrinter = this._selectedPrinterService.getSelectedPrinter(this.eventId);
        //             setTimeout(() =>
        //                 this.openPrinterModal()
        //                 , 100);
        //         }
        //     },
        // );
    }
}
