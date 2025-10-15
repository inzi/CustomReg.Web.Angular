import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentPortalSettingsComponent } from './payment-portal-settings.component';

xdescribe('PaymentPortalSettingsComponent', () => {
    let component: PaymentPortalSettingsComponent;
    let fixture: ComponentFixture<PaymentPortalSettingsComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [PaymentPortalSettingsComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(PaymentPortalSettingsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
