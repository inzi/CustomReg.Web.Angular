import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ExhibitingCompanyMembersComponent } from './exhibiting-company-members.component';

xdescribe('ExhibitingCompanyMembersComponent', () => {
    let component: ExhibitingCompanyMembersComponent;
    let fixture: ComponentFixture<ExhibitingCompanyMembersComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [ExhibitingCompanyMembersComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(ExhibitingCompanyMembersComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
