import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddressDisplayComponent } from './address-display.component';
import { AddressDto } from '@shared/service-proxies/service-proxies';

describe('AddressDisplayComponent', () => {
    let component: AddressDisplayComponent;
    let fixture: ComponentFixture<AddressDisplayComponent>;
    const expectedValue: AddressDto = new AddressDto({
        line1: '123 Any Street',
        line2: 'Apt #3157',
        city: 'Any Town',
        administrativeDivision: 'Texas',
        postalCode: '75028',
        country: 'United States',
    });

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [AddressDisplayComponent],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(AddressDisplayComponent);
        component = fixture.componentInstance;
        component.address = expectedValue;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should display line1 value', () => {
        let actualValue = '';
        const titleEl: HTMLElement = fixture.nativeElement;
        actualValue = titleEl.textContent;
        expect(actualValue).toContain(expectedValue.line1);
    });

    it('should display line2 value', () => {
        let actualValue = '';
        const titleEl: HTMLElement = fixture.nativeElement;
        actualValue = titleEl.textContent;
        expect(actualValue).toContain(expectedValue.line2);
    });

    it('should display city value', () => {
        let actualValue = '';
        const titleEl: HTMLElement = fixture.nativeElement;
        actualValue = titleEl.textContent;
        expect(actualValue).toContain(expectedValue.city);
    });

    it('should display state value', () => {
        let actualValue = '';
        const titleEl: HTMLElement = fixture.nativeElement;
        actualValue = titleEl.textContent;
        expect(actualValue).toContain(expectedValue.administrativeDivision);
    });

    it('should display postal code value', () => {
        let actualValue = '';
        const titleEl: HTMLElement = fixture.nativeElement;
        actualValue = titleEl.textContent;
        expect(actualValue).toContain(expectedValue.postalCode);
    });

    it('should display country value', () => {
        let actualValue = '';
        const titleEl: HTMLElement = fixture.nativeElement;
        actualValue = titleEl.textContent;
        expect(actualValue).toContain(expectedValue.country);
    });
});
