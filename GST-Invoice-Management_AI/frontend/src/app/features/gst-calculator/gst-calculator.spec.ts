import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GstCalculator } from './gst-calculator';

describe('GstCalculator', () => {
  let component: GstCalculator;
  let fixture: ComponentFixture<GstCalculator>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GstCalculator],
    }).compileComponents();

    fixture = TestBed.createComponent(GstCalculator);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
