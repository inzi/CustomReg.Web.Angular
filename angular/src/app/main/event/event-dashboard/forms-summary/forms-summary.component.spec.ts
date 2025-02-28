import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FormsSummaryComponent } from './forms-summary.component';

xdescribe('FormsSummaryComponent', () => {
    let component: FormsSummaryComponent;
    let fixture: ComponentFixture<FormsSummaryComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [FormsSummaryComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(FormsSummaryComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
