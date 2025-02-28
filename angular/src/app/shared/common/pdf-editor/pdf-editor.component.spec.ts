import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PdfEditorComponent } from './pdf-editor.component';

xdescribe('PdfEditorComponent', () => {
    let component: PdfEditorComponent;
    let fixture: ComponentFixture<PdfEditorComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [PdfEditorComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(PdfEditorComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
