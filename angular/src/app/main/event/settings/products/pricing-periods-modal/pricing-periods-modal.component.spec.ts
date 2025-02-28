import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PricingPeriodsModalComponent } from './pricing-periods-modal.component';

xdescribe('PricingPeriodsModalComponent', () => {
    let component: PricingPeriodsModalComponent;
    let fixture: ComponentFixture<PricingPeriodsModalComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [PricingPeriodsModalComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(PricingPeriodsModalComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
