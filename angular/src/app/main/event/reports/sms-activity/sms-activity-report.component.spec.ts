import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SmsActivityReportComponent } from './sms-activity-report.component';

describe('SmsActivityReportComponent', () => {
  let component: SmsActivityReportComponent;
  let fixture: ComponentFixture<SmsActivityReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SmsActivityReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SmsActivityReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

