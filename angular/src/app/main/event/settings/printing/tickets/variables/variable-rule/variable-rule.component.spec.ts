import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { VariableRuleComponent } from './variable-rule.component';

xdescribe('VariableRuleComponent', () => {
    let component: VariableRuleComponent;
    let fixture: ComponentFixture<VariableRuleComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [VariableRuleComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(VariableRuleComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
