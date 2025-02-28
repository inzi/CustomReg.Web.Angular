import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistrantTypesComponent } from './registrant-types.component';

xdescribe('RegistrantTypesComponent', () => {
    let component: RegistrantTypesComponent;
    let fixture: ComponentFixture<RegistrantTypesComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [RegistrantTypesComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(RegistrantTypesComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
