import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditPromoCodeModalComponent } from './edit-promo-code-modal.component';

xdescribe('EditPromoCodeModalComponent', () => {
    let component: EditPromoCodeModalComponent;
    let fixture: ComponentFixture<EditPromoCodeModalComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [EditPromoCodeModalComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(EditPromoCodeModalComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
