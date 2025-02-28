import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RechargePaymentModalComponent } from './recharge-payment-modal.component';

xdescribe('RechargePaymentModalComponent', () => {
    let component: RechargePaymentModalComponent;
    let fixture: ComponentFixture<RechargePaymentModalComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [RechargePaymentModalComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(RechargePaymentModalComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
