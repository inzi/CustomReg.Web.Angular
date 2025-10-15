import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { OnsitePortalSettingsComponent } from './onsite-portal-settings.component';

xdescribe('OnsitePortalSettingsComponent', () => {
    let component: OnsitePortalSettingsComponent;
    let fixture: ComponentFixture<OnsitePortalSettingsComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [OnsitePortalSettingsComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(OnsitePortalSettingsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
