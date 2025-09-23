import {
    Component,
    OnChanges,
    Injector,
    ViewChild,
    TemplateRef,
    Input,
    OnInit,
    Output,
    EventEmitter,
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Html5QrcodeScanner } from 'html5-qrcode';

@Component({
    selector: 'app-qrcode-scanner',
    templateUrl: './qrcode-scanner.component.html',
    styleUrls: ['./qrcode-scanner.component.css'],
})
export class QRCodeScannerComponent extends AppComponentBase implements OnInit {
    html5QrcodeScanner: any;
    scannedQRCode: string = '';

    @Output() qrCodeRead = new EventEmitter<string>();

    constructor(injector: Injector) {
        super(injector);
    }

    onScanSuccess(decodedText: string, decodedResult: any) {
        // simple debounce logic only send the decoded text once
        if (decodedText != this.scannedQRCode) {
            this.qrCodeRead.emit(decodedText);
        }
        this.scannedQRCode = decodedText;
        // clear scanned QR Code after a delay
        setTimeout(this.resetScannedQRCode.bind(this), 10000);
    }

    onScanFailure(error) {
        // handle scan failure, usually better to ignore and keep scanning.
        // for example:
        //console.warn(`Code scan error = ${error}`);
    }

    resetScannedQRCode() {
        this.scannedQRCode = '';
    }

    ngOnInit(): void {
        this.html5QrcodeScanner = new Html5QrcodeScanner(
            'reader',
            { fps: 1, qrbox: { width: 250, height: 250 } },
            /* verbose= */ false
        );
        this.html5QrcodeScanner.render(this.onScanSuccess.bind(this), this.onScanFailure.bind(this));
    }
}
