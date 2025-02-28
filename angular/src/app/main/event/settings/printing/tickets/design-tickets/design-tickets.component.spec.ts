import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DesignTicketsComponent } from './design-tickets.component';

xdescribe('DesignTicketsComponent', () => {
    let component: DesignTicketsComponent;
    let fixture: ComponentFixture<DesignTicketsComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [DesignTicketsComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(DesignTicketsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
