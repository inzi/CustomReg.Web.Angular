import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ExhibitorPortalSettingsComponent } from './exhibitor-portal-settings.component';

xdescribe('ExhibitorPortalSettingsComponent', () => {
    let component: ExhibitorPortalSettingsComponent;
    let fixture: ComponentFixture<ExhibitorPortalSettingsComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [ExhibitorPortalSettingsComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(ExhibitorPortalSettingsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
