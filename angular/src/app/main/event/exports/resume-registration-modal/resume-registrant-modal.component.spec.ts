import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ResumeRegistrantModalComponent } from './resume-registrant-modal.component';

xdescribe('ResumeRegistrantModalComponent', () => {
    let component: ResumeRegistrantModalComponent;
    let fixture: ComponentFixture<ResumeRegistrantModalComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [ResumeRegistrantModalComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(ResumeRegistrantModalComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
