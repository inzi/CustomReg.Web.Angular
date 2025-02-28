import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddRegistrantModalComponent } from './add-registrant-modal.component';

xdescribe('AddRegistrantModalComponent', () => {
    let component: AddRegistrantModalComponent;
    let fixture: ComponentFixture<AddRegistrantModalComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [AddRegistrantModalComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(AddRegistrantModalComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
