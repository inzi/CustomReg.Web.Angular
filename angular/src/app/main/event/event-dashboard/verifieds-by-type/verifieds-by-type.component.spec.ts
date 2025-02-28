import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { VerifiedsByTypeComponent } from './verifieds-by-type.component';

xdescribe('VerifiedsByTypeComponent', () => {
    let component: VerifiedsByTypeComponent;
    let fixture: ComponentFixture<VerifiedsByTypeComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [VerifiedsByTypeComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(VerifiedsByTypeComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
