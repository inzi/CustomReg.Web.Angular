import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectPrinterComponent } from './select-printer.component';

xdescribe('SelectPrinterComponent', () => {
    let component: SelectPrinterComponent;
    let fixture: ComponentFixture<SelectPrinterComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [SelectPrinterComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(SelectPrinterComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
