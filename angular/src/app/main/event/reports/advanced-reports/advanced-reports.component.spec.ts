import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AdvancedReportsComponent } from './advanced-reports.component';

xdescribe('AdvancedReportsComponent', () => {
    let component: AdvancedReportsComponent;
    let fixture: ComponentFixture<AdvancedReportsComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [AdvancedReportsComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(AdvancedReportsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
