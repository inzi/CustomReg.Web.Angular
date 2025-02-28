import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddOrEditPaymentModalComponent } from './add-or-edit-payment-modal.component';

xdescribe('AddOrEditPaymentModalComponent', () => {
    let component: AddOrEditPaymentModalComponent;
    let fixture: ComponentFixture<AddOrEditPaymentModalComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [AddOrEditPaymentModalComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(AddOrEditPaymentModalComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
