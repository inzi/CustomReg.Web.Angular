import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ScannerSettingsComponent } from './scanner-settings.component';

xdescribe('ScannerSettingsComponent', () => {
    let component: ScannerSettingsComponent;
    let fixture: ComponentFixture<ScannerSettingsComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [ScannerSettingsComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(ScannerSettingsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
