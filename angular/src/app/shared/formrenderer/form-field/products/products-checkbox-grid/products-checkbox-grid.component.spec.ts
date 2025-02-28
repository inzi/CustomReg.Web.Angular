import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductsCheckboxGridComponent } from './products-checkbox-grid.component';

xdescribe('ProductsCheckboxGridComponent', () => {
    let component: ProductsCheckboxGridComponent;
    let fixture: ComponentFixture<ProductsCheckboxGridComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [ProductsCheckboxGridComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(ProductsCheckboxGridComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
