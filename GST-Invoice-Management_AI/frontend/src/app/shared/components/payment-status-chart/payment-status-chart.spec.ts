import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentStatusChart } from './payment-status-chart';

describe('PaymentStatusChart', () => {
  let component: PaymentStatusChart;
  let fixture: ComponentFixture<PaymentStatusChart>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentStatusChart],
    }).compileComponents();

    fixture = TestBed.createComponent(PaymentStatusChart);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
