import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductsRadioGridComponent } from './products-radio-grid.component';

xdescribe('ProductsRadioGridComponent', () => {
    let component: ProductsRadioGridComponent;
    let fixture: ComponentFixture<ProductsRadioGridComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [ProductsRadioGridComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(ProductsRadioGridComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
