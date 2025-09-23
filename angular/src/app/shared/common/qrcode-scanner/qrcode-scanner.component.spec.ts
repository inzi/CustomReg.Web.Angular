import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { QRCodeScannerComponent } from './qrcode-scanner.component';

xdescribe('QRCodeScannerComponent', () => {
    let component: QRCodeScannerComponent;
    let fixture: ComponentFixture<QRCodeScannerComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [QRCodeScannerComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(QRCodeScannerComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
