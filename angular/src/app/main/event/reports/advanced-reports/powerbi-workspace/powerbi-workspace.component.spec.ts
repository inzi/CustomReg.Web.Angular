import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PowerBiWorkspaceComponent } from './powerbi-workspace.component';

xdescribe('PowerbiWorkspaceComponent', () => {
    let component: PowerBiWorkspaceComponent;
    let fixture: ComponentFixture<PowerBiWorkspaceComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [PowerBiWorkspaceComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(PowerBiWorkspaceComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
