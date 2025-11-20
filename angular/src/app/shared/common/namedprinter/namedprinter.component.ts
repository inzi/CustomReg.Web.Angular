import { Component, OnChanges, Injector, ViewChild, TemplateRef, Input, OnInit, AfterViewInit, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { NamedPrinterDto, NamedPrinterType, NamedPrintingServiceProxy } from '@shared/service-proxies/service-proxies';
import { NamedPrinterService } from './namedprinter.service';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { AppConsts } from '@shared/AppConsts';
import { finalize } from 'rxjs/operators';
import { result } from 'lodash';
import swal from 'sweetalert2';

@Component({
    selector: 'app-named-printer',
    templateUrl: './namedprinter.component.html',
    styleUrls: ['./namedprinter.component.css'],
    providers: [NamedPrinterService]
})
export class NamedPrinterComponent extends AppComponentBase implements OnInit, OnChanges, AfterViewInit {
    @Input() eventId = 1;
    @Input() namedPrinter = this.newNamedPrinterDto();
    @Input() originalNamedPrinter = this.newNamedPrinterDto();
    @Input() queued = false;

    @Output() delete: EventEmitter<NamedPrinterDto> = new EventEmitter<NamedPrinterDto>();
    @Output() update: EventEmitter<NamedPrinterDto> = new EventEmitter<NamedPrinterDto>();
    @Output() save: EventEmitter<NamedPrinterDto> = new EventEmitter<NamedPrinterDto>();
    @Output() create = new EventEmitter<NamedPrinterDto>();

    loading = false;

    tlClientPrintUrl = AppConsts.printingBaseUrl + '/Downloads/CustomRegClientPrint-win.exe';
    advancedSettingsEnabled = false;

    truncateNamedPrinterName = function (str, length) {

        let ending = '...';

        if (str.length > length) {
            return str.substring(0, length - ending.length) + ending;
        } else {
            return str;
        }
    };

    newNamedPrinterDto() {
        return new NamedPrinterDto({
            id: '',
            namedPrinterType: 0,
            namedPrinterName: '',
            nowhere: true,
            printerName: '',
            wpAsImage: false,
            wpAsImageDPI: 300,
            host: '192.168.',
            port: 6101,
            host2: '192.168.',
            port2: 6101,
            n1AsImage: false,
            n1AsImageDPI: 300,
            n2AsImage: false,
            n2AsImageDPI: 300,
            dpi: 300,
            dpI2: 300,
            language: 'ZPL',
            orientation: 'portrait',
            eventId: this.eventId,
            namedPrinterGroup: undefined
        });
    };

    patchNamedPrinterDto(np: NamedPrinterDto) {
        var _np = this.newNamedPrinterDto();
        np.id = (np.id === undefined) ? _np.id : np.id;
        np.namedPrinterType = (np.namedPrinterType === undefined) ? _np.namedPrinterType : np.namedPrinterType;
        np.namedPrinterName = (np.namedPrinterName === undefined) ? _np.namedPrinterName : np.namedPrinterName;
        np.nowhere = (np.nowhere === undefined) ? _np.nowhere : np.nowhere;
        np.printerName = (np.printerName === undefined) ? _np.printerName : np.printerName;
        np.host = (np.host === undefined) ? _np.host : np.host;
        np.port = (np.port === undefined) ? _np.port : np.port;
        np.host2 = (np.host2 === undefined) ? _np.host2 : np.host2;
        np.port2 = (np.port2 === undefined) ? _np.port2 : np.port2;
        np.dpi = (np.dpi === undefined) ? _np.dpi : np.dpi;
        np.language = (np.language === undefined) ? _np.language : np.language;
        np.orientation = (np.orientation === undefined) ? _np.orientation : np.orientation;
        np.eventId = (np.eventId === undefined) ? _np.eventId : np.eventId;
        np.namedPrinterGroup = (np.namedPrinterGroup === undefined) ? _np.namedPrinterGroup : np.namedPrinterGroup;
        return np;
    }



    @ViewChild('namedPrinterModal') namedPrinterModal: TemplateRef<any>;
    namedPrinterModalRef: BsModalRef;


    namedPrinterForm = new FormGroup({
        id: new FormControl(),
        namedPrinterName: new FormControl('', [Validators.required]),
        namedPrinterGroup: new FormControl(''),
        eventId: new FormControl(this.eventId)
    });
    get id() { return this.namedPrinterForm.get('id'); }
    get namedPrinterName() { return this.namedPrinterForm.get('namedPrinterName'); }
    get namedPrinterGroup() { return this.namedPrinterForm.get('namedPrinterGroup'); }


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
        language: new FormControl('ZPL', [
            Validators.required
        ]),
        orientation: new FormControl('Portrait', [
            Validators.required
        ])
    });
    get host() { return this.networkPrinterForm.get('host'); }
    get port() { return this.networkPrinterForm.get('port'); }
    get host2() { return this.networkPrinterForm.get('host2'); }
    get port2() { return this.networkPrinterForm.get('port2'); }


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
        ])
    });
    get printerName() { return this.windowsPrinterForm.get('printerName'); }


    constructor(
        injector: Injector,
        private modalService: BsModalService,
        private _namedPrinterService: NamedPrinterService,
    ) {
        super(injector);
    }

    ngOnInit() {

        // set defaults and any missing values

        this.patch();
    }
    ngAfterViewInit() {

        this.setForms();
        if (this.namedPrinter.id == '') {
            this.openPrinterModal();
        }

    }

    patch(){
        this.namedPrinter = this.patchNamedPrinterDto(this.namedPrinter);
        var js =JSON.stringify(this.namedPrinter)
        this.originalNamedPrinter = JSON.parse(js);
        var y = 0;
    }

    ngOnChanges() {
        //this.selectedPrinter = this._selectedPrinterService.getSelectedPrinter(this.eventId);
        this.patch();
    }

    setForms() {
        this.namedPrinterForm.setValue({
            id: this.namedPrinter.id,
            namedPrinterName: this.namedPrinter.namedPrinterName,
            namedPrinterGroup: this.namedPrinter.namedPrinterGroup,
            eventId: this.eventId,
        });
        this.networkPrinterForm.setValue({
            host: this.namedPrinter.host,
            port: this.namedPrinter.port.toString(),
            host2: this.namedPrinter.host2,
            port2: this.namedPrinter.port2.toString(),
            dpi: this.namedPrinter.dpi,
            orientation: this.namedPrinter.orientation,
            language: this.namedPrinter.language,
        });
        this.windowsPrinterForm.setValue({
            printerName: this.namedPrinter.printerName,
            dpi: this.namedPrinter.dpi,
            orientation: this.namedPrinter.orientation,
            language: this.namedPrinter.language,
        });
    }

    openPrinterModal() {
        // this.namedPrinterModalRef = this.modalService.show(this.namedPrinterModal);
        this.namedPrinterModalRef = this.modalService.show(this.namedPrinterModal);
    }

    hideNamedPrinterModal() {
        this.namedPrinterModalRef.hide();
    }

    cancelPrinterModal() {
         this.namedPrinter = JSON.parse(JSON.stringify(this.originalNamedPrinter));
         this.setForms();
        if (this.namedPrinter.id == '') {
            this.delete.emit();
        }
        this.hideNamedPrinterModal();
        // console.log('hidden');
    }
    // Printers

    selectNetworkPrinter() {

        let _p = new NamedPrinterDto();
        _p.id = this.id.value;
        _p.namedPrinterName = this.namedPrinterName.value;
        _p.namedPrinterGroup = this.namedPrinterGroup.value;

        _p.nowhere = false;
        _p.host = this.host.value;
        _p.port = +this.port.value;
        _p.host2 = this.host2.value;
        _p.port2 = +this.port2.value;
        _p.dpi = 300;
        _p.language = 'ZPL';
        _p.orientation = 'Portrait';
        _p.printerName = undefined;
        _p.eventId = this.eventId;

        if (_p.printerName=='' || _p.printerName==undefined || _p.printerName==null)
        {
            _p.namedPrinterType = NamedPrinterType.Network;
        }
        else
        {
            _p.namedPrinterType = NamedPrinterType.Windows;
        }

        this.saveNamedPrinter(_p);
    }

    selectWindowsPrinter() {

        let _p = new NamedPrinterDto();
        _p.id = this.id.value;
        _p.namedPrinterName = this.namedPrinterName.value;
        _p.namedPrinterGroup = this.namedPrinterGroup.value;

        _p.printerName = this.printerName.value;
        _p.nowhere = false;
        _p.host = undefined;
        _p.port = undefined;
        _p.host2 = undefined;
        _p.dpi = 300;
        _p.language = 'ZPL';
        _p.orientation = 'Portrait';
        _p.eventId = this.eventId;

        this.saveNamedPrinter(_p);
    }

    saveNamedPrinter(printer: NamedPrinterDto) {
        this._namedPrinterService.saveNamedPrinter(printer)
            .pipe(finalize(() => {
                this.loading = false;
                //this.patchForms();
                this.originalNamedPrinter = JSON.parse(JSON.stringify(this.namedPrinter));
                this.create.emit(this.namedPrinter);
            }))
            .subscribe(result => {
                this.namedPrinter = result;
                this.hideNamedPrinterModal();
                this.notify.success('Named Printer Saved');

            });
    }

    deleteNamedPrinter() {
        if (this.namedPrinter.id == '') {
            this.delete.emit();
        }
        else {
            this._namedPrinterService.deleteNamedPrinter(this.namedPrinter)
                .pipe(finalize(() => this.loading = false))
                .subscribe(result => {
                    this.delete.emit();
                });
        }
    }

    checkNameAvailable(e) {
        // var _avail = this._namedPrinterService.
        //let __this = this;
        var _name = e.currentTarget.value;
        var _originalName = this.namedPrinter.namedPrinterName;
        if (_name !== this.namedPrinter.namedPrinterName) {
            this._namedPrinterService.nameavailable(this.eventId, _name, _originalName)
                .pipe(finalize(() => this.loading = false))
                .subscribe(result => {
                    if (result == false) {
                        swal.fire({
                            text: this.l('This printer name is already in use!'),
                            timer: 10000,
                            icon: 'error'
                        });
                        this.namedPrinterForm.patchValue({
                            namedPrinterName: _originalName
                        });
                    }
                });
        }
    }
}
