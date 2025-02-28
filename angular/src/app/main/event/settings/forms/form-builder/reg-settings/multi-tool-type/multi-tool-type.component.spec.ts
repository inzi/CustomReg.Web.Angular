import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiToolTypeComponent } from './multi-tool-type.component';

xdescribe('MultiToolTypeComponent', () => {
    let component: MultiToolTypeComponent;
    let fixture: ComponentFixture<MultiToolTypeComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [MultiToolTypeComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(MultiToolTypeComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
