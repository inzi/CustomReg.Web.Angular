import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistrationTrendComponent } from './registration-trend.component';

xdescribe('RegistrationTrendComponent', () => {
    let component: RegistrationTrendComponent;
    let fixture: ComponentFixture<RegistrationTrendComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [RegistrationTrendComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(RegistrationTrendComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
