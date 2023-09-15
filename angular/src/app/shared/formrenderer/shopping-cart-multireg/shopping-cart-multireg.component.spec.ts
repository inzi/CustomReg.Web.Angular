import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ShoppingCartMultiregComponent } from './shopping-cart-multireg.component';

describe('ShoppingCartMultiregComponent', () => {
  let component: ShoppingCartMultiregComponent;
  let fixture: ComponentFixture<ShoppingCartMultiregComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ShoppingCartMultiregComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ShoppingCartMultiregComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
