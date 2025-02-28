import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddExhibitorModalComponent } from './add-exhibitor-modal.component';

xdescribe('AddExhibitorModalComponent', () => {
    let component: AddExhibitorModalComponent;
    let fixture: ComponentFixture<AddExhibitorModalComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [AddExhibitorModalComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(AddExhibitorModalComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
