import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BarcodeSettingsComponent } from './barcode-settings.component';

xdescribe('BarcodeSettingsComponent', () => {
    let component: BarcodeSettingsComponent;
    let fixture: ComponentFixture<BarcodeSettingsComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [BarcodeSettingsComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(BarcodeSettingsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
