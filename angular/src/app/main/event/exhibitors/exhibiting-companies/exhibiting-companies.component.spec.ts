import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ExhibitingCompaniesComponent } from './exhibiting-companies.component';

xdescribe('ExhibitingCompaniesComponent', () => {
    let component: ExhibitingCompaniesComponent;
    let fixture: ComponentFixture<ExhibitingCompaniesComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [ExhibitingCompaniesComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(ExhibitingCompaniesComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
