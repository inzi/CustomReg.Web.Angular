import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RevenueExportComponent } from './revenue-export.component';

xdescribe('RevenueExportComponent', () => {
    let component: RevenueExportComponent;
    let fixture: ComponentFixture<RevenueExportComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [RevenueExportComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(RevenueExportComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
