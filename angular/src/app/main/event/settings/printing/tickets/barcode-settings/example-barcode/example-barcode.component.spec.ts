import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ExampleBarcodeComponent } from './example-barcode.component';

xdescribe('ExampleBarcodeComponent', () => {
    let component: ExampleBarcodeComponent;
    let fixture: ComponentFixture<ExampleBarcodeComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [ExampleBarcodeComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(ExampleBarcodeComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
