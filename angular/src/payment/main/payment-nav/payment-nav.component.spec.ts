import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentNavComponent } from './payment-nav.component';

xdescribe('PaymentNavComponent', () => {
    let component: PaymentNavComponent;
    let fixture: ComponentFixture<PaymentNavComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [PaymentNavComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(PaymentNavComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
