import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DemographicsComponent } from '@app/main/event/reports/demographics/demographics.component';

xdescribe('DemographicsComponent', () => {
    let component: DemographicsComponent;
    let fixture: ComponentFixture<DemographicsComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [DemographicsComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(DemographicsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
