import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ExhibitingCompaniesBulkEditComponent } from './exhibiting-companies-bulk-edit.component';

xdescribe('ExhibitingCompaniesBulkEditComponent', () => {
    let component: ExhibitingCompaniesBulkEditComponent;
    let fixture: ComponentFixture<ExhibitingCompaniesBulkEditComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [ExhibitingCompaniesBulkEditComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(ExhibitingCompaniesBulkEditComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
