import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SessionRosterComponent } from './session-roster.component';

xdescribe('SessionRosterComponent', () => {
    let component: SessionRosterComponent;
    let fixture: ComponentFixture<SessionRosterComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [SessionRosterComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(SessionRosterComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
