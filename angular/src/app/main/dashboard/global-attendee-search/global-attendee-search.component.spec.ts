import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GlobalAttendeeSearchComponent } from './global-attendee-search.component';

xdescribe('GlobalAttendeeSearchComponent', () => {
    let component: GlobalAttendeeSearchComponent;
    let fixture: ComponentFixture<GlobalAttendeeSearchComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [GlobalAttendeeSearchComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(GlobalAttendeeSearchComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
