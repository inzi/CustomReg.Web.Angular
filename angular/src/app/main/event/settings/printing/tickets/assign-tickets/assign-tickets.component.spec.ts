import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignTicketsComponent } from './assign-tickets.component';

xdescribe('AssignTicketsComponent', () => {
    let component: AssignTicketsComponent;
    let fixture: ComponentFixture<AssignTicketsComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [AssignTicketsComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(AssignTicketsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
