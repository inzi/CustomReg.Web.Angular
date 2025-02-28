import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AttendeeGroupsComponent } from './attendee-groups.component';

xdescribe('AttendeeGroupsComponent', () => {
    let component: AttendeeGroupsComponent;
    let fixture: ComponentFixture<AttendeeGroupsComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [AttendeeGroupsComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(AttendeeGroupsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
