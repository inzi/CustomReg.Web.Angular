import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FormPaymentSettingsComponent } from './form-payment-settings.component';

xdescribe('FormPaymentSettingsComponent', () => {
    let component: FormPaymentSettingsComponent;
    let fixture: ComponentFixture<FormPaymentSettingsComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [FormPaymentSettingsComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(FormPaymentSettingsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
