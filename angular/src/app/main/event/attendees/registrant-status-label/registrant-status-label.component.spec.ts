import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistrantStatusLabelComponent } from './registrant-status-label.component';

xdescribe('RegistrantStatusLabelComponent', () => {
    let component: RegistrantStatusLabelComponent;
    let fixture: ComponentFixture<RegistrantStatusLabelComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [RegistrantStatusLabelComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(RegistrantStatusLabelComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
