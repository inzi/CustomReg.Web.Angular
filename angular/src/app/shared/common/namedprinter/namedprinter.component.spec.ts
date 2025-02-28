import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NamedPrinterComponent } from './namedprinter.component';

xdescribe('SelectPrinterComponent', () => {
    let component: NamedPrinterComponent;
    let fixture: ComponentFixture<NamedPrinterComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [NamedPrinterComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(NamedPrinterComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
