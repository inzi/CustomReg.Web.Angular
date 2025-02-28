import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditRegistrantSeatsComponent } from './edit-registrant-seats.component';

xdescribe('EditRegistrantSeatsComponent', () => {
    let component: EditRegistrantSeatsComponent;
    let fixture: ComponentFixture<EditRegistrantSeatsComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [EditRegistrantSeatsComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(EditRegistrantSeatsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
