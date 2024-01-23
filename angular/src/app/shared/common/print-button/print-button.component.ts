import { Component, Input, Injector, Output, EventEmitter, ViewChild, ElementRef, OnChanges } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

import { RegistrantTicketDto, PaymentStatus, RegistrantStatus } from '@shared/service-proxies/service-proxies';
import { RegistrantServiceProxy, RegistrantDto } from '@shared/service-proxies/service-proxies';
import { SelectedPrinterService } from '../select-printer/selected-printer.service';

import { AppConsts } from '@shared/AppConsts';
import { SelectPrinterComponent } from '../select-printer/select-printer.component';
import { catchError, finalize } from 'rxjs/operators';
import { throwError } from 'rxjs';


@Component({
    selector: 'registrant-print-button',
    templateUrl: './print-button.component.html',
    styleUrls: ['./print-button.component.css']
})
export class PrintButtonComponent extends AppComponentBase implements OnChanges {

    @Input() registrant: RegistrantDto;

    @Output() onPrinted = new EventEmitter<RegistrantDto>();

    @ViewChild('selectPrinter') selectPrinterComponent: SelectPrinterComponent;
    get selectedPrinter() { return this.selectPrinterComponent && this.selectPrinterComponent.selectedPrinter; }

    printing = false;
    @ViewChild('tlPrintIFrame') tlPrintIFrame: ElementRef;
    // @ViewChild('tlPrintIFrameBadge', { static: false }) tlPrintIFrameBadge: ElementRef;

    needsPhoto = false;

    canPrint = false;

    printVerbiage = 'Print';
    printmsg = '';

    saving = false;

    printSuccessMessage = "Printed!";

    constructor(
        injector: Injector,
        private _registrantService: RegistrantServiceProxy,
        private _selectedPrinterService: SelectedPrinterService,
    ) {
        super(injector);
    }

    ngOnChanges() {
        this.setStatusActions();
    }

    setStatusActions() {
        this.needsPhoto = this.event.settings.photoRequiredForCheckin &&
            !this.permission.isGranted('Pages.Tenant.Event.Attendees.CanAlwaysPrint') &&
            this.registrant &&
            !this.registrant.photoId;

        let checkinRequirementsMet = this.registrant &&
            this.registrant.paymentStatus === PaymentStatus.PaidInFull &&
            this.needsPhoto == false;

        this.canPrint = this.permission.isGranted('Pages.Tenant.Event.Attendees.CanAlwaysPrint') ||
            checkinRequirementsMet;
    }

    savePhoto(id: string) {
        this.saving = true;
        this._registrantService.setPhoto(this.registrant.id, id)
            .pipe(finalize(() => this.saving = false))
            .subscribe(result => {
                this.registrant.photoId = id;
                this.registrant.photoBase64 = result;
                this.setStatusActions();
            });
    }

    print(document: RegistrantTicketDto, quantity: number = 1) {
        this.printing = true;

        let printIt = () => {
//            this._registrantService.print(this.registrant.id, this.selectedPrinter, document.templateFileId, quantity)
              this._registrantService.print(this.registrant.id, document.templateFileId, quantity, this.selectedPrinter)
                .pipe(catchError(err => {
                    this.printing = false;
                    return throwError(err);
                }))
                .subscribe(() => this.pollForPrintJob());
        };

        if (this.registrant.printBadgeMessage) {
            this.message.confirm(
                this.l('PrintBadgeMessageDescription'),
                this.registrant.printBadgeMessage,
                isConfirmed => {
                    if (isConfirmed) {
                        printIt();
                    } else {
                        this.printing = false;
                    }
                }
            );
        } else {
            printIt();
        }
    }

    printAll() {
        this.printing = true;

        let printIt = () => {
            this._registrantService.printAll(this.registrant.id, this.selectedPrinter)
                .pipe(catchError(err => {
                    this.printing = false;
                    return throwError(err);
                }))
                .subscribe(() => this.pollForPrintJob());
        };

        if (this.registrant.verified) {
            this.message.confirm(
                'Re-Print?',
                'Has already been Printed / Verified',
                isConfirmed => {
                    if (isConfirmed) {
                        printIt();
                    } else {
                        this.printing = false;
                    }
                }
            );
        } else if (this.registrant.printBadgeMessage) {
            this.message.confirm(
                this.registrant.printBadgeMessage,
                this.l('PrintBadgeMessageHeader'),
                isConfirmed => {
                    if (isConfirmed) {
                        printIt();
                    } else {
                        this.printing = false;
                    }
                }
            );
        } else {
            printIt();
        }
    }

    pollForPrintJob(): void {
        let printSuccess = () => {
            setTimeout(() => {
                this.registrant.verified = true;
                this.registrant.status = RegistrantStatus.Verified;

                this.printing = false;
                this.onPrinted.emit(this.registrant);
                if (!this.printmsg) {
                    let printerName = this._selectedPrinterService.displayName(this.selectedPrinter);
                    this.notify.success(this.l('PrintedTo{0}', printerName));
                }
                else {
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
               // let webPrintJobUrlBadge = AppConsts.printingBaseUrl +
                //'/WebPrintJob/Network?eventId=' + this.event.id + '&host=' + this.selectedPrinter.networkPrinter2.host;
                webPrintJobUrl = webPrintJobUrl + '&host2=' + this.selectedPrinter.networkPrinter2.host;
                this.printmsg = this.l('PrintedTo{0}', printerName + ' & ' + this.selectedPrinter.networkPrinter2.host);
               // this.tlPrintIFrameBadge.nativeElement.src = 'tlprint:' + webPrintJobUrl;

            }
            this.tlPrintIFrame.nativeElement.src = 'tlprint:' + webPrintJobUrl;
            printSuccess();

        } else if (this.selectedPrinter &&
            this.selectedPrinter.windowsPrinter &&
            this.selectedPrinter.windowsPrinter.printerName.toLowerCase().startsWith('db') == false) {
            let webPrintJobUrl = AppConsts.printingBaseUrl +
                '/WebPrintJob/Windows?eventId=' + this.event.id + '&printerName=' + this.selectedPrinter.windowsPrinter.printerName;

            this.tlPrintIFrame.nativeElement.src = 'tlprint:' + webPrintJobUrl;
            printSuccess();
        } else {
            printSuccess(); //if db printing
        }
    }

}
