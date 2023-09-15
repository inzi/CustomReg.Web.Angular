import { Injectable } from '@angular/core';
// import { PrinterRouting } from '@shared/service-proxies/service-proxies';
import { NamedPrintingServiceProxy, NamedPrinterDto } from '@shared/service-proxies/service-proxies';
import * as internal from 'assert';
import { Subject } from 'rxjs';

@Injectable()
export class NamedPrinterService {

    // private namedPrinter = new Subject<NamedPrinterDto>();
    // public namedPrinter$ = this.namedPrinter.asObservable();
    constructor(
        private _namedPrintingAppService: NamedPrintingServiceProxy,
    ) { }

    getNamedPrinter(id: string) {

        // this._eventAppService.getEvents(undefined, undefined, undefined, false, undefined, 40, 0)
        //     .pipe(finalize(() => this.loading = false))
        //     .subscribe(result => {
        //         this.events = result.items;
        //     });

        return this._namedPrintingAppService.get(id);
        // .subscribe(result => {
        //     this.namedPrinter;
        // });

        //        return this.namedPrinter
        // return NamedPrinterDto(this.namedPrinter);
    }

    deleteNamedPrinter(printer: NamedPrinterDto) {
        return this._namedPrintingAppService.delete(printer.id);
        // .subscribe(result => {
        //     this.namedPrinter;
        // })
    }

    saveNamedPrinter(printer: NamedPrinterDto) {

        return this._namedPrintingAppService.createOrEdit(printer);
        // .subscribe(result=>{
        //     this.namedPrinter;
        // })
    }

    // TODO MCN Add named printer name check availability method


    displayName(selectedPrinter: NamedPrinterDto): any {
        return selectedPrinter.namedPrinterName;
    }

    nameavailable(eventId: number, name: string, originalName: string) {
        return this._namedPrintingAppService.nameAvailable(eventId, name);
    }
}
