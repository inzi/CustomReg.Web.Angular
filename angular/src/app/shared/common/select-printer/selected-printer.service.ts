import { Injectable } from '@angular/core';
import { PrinterRouting } from '@shared/service-proxies/service-proxies';
import { Subject } from 'rxjs';
import { NamedPrintingServiceProxy, NamedPrinterDto } from '@shared/service-proxies/service-proxies';

@Injectable()
export class SelectedPrinterService {

    private printerSelected = new Subject<PrinterRouting>();
    public printerSelected$ = this.printerSelected.asObservable();

    constructor(
        private _namedPrintingAppService: NamedPrintingServiceProxy,
    ) { }

    getSelectedPrinter(eventId: number): PrinterRouting {
        let selectedPrinter = localStorage.getItem(this.getPrinterStorageKey(eventId)) || null;
        if (selectedPrinter) {
            return PrinterRouting.fromJS(JSON.parse(selectedPrinter));
        } else {
            return null;
        }
    }
    selectPrinter(eventId: number, printer: PrinterRouting) {
        if (printer) {
            localStorage.setItem(this.getPrinterStorageKey(eventId), JSON.stringify(printer));
        } else {
            localStorage.removeItem(this.getPrinterStorageKey(eventId));
        }
        this.printerSelected.next(printer);
    }

    private getPrinterStorageKey(eventId: number) { return 'selected-printer-for-' + eventId; }


    displayName(selectedPrinter: PrinterRouting): any {
        return selectedPrinter && selectedPrinter.networkPrinter ?
                selectedPrinter.networkPrinter.host :
                selectedPrinter && selectedPrinter.windowsPrinter && selectedPrinter.windowsPrinter.printerName;
    }

    getNamedPrinterByName (eventid:number, namedPrinterName:string) {
        return this._namedPrintingAppService.getByEventIdAndName(eventid, namedPrinterName)
    }

    getAllNamedPrintersForEvent(eventid: number)
    {
        return this._namedPrintingAppService.getAllForEvent(eventid);
    }
}
