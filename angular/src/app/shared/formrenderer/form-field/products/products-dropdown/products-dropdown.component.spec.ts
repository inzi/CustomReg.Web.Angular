import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductsDropdownComponent } from './products-dropdown.component';

xdescribe('ProductsDropdownComponent', () => {
    let component: ProductsDropdownComponent;
    let fixture: ComponentFixture<ProductsDropdownComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [ProductsDropdownComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(ProductsDropdownComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
