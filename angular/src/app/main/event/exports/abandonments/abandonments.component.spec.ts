import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AbandonmentsComponent } from './abandonments.component';

xdescribe('AbandonmentsComponent', () => {
    let component: AbandonmentsComponent;
    let fixture: ComponentFixture<AbandonmentsComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [AbandonmentsComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(AbandonmentsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
