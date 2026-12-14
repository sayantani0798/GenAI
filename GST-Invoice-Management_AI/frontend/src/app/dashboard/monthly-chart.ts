import { Component, computed, input, signal } from '@angular/core';

import { MonthlySales } from './dashboard-api';
import { InrPipe, formatInr } from './inr';

/** Evenly spaced round ticks from 0 up to at least `max`. */
export function axisTicks(max: number): number[] {
  if (max <= 0) {
    return [0];
  }
  const rough = max / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5].map((n) => n * power).find((n) => n >= rough) ?? 10 * power;

  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step);
}

@Component({
  selector: 'app-monthly-chart',
  imports: [InrPipe],
  templateUrl: './monthly-chart.html',
  styleUrl: './monthly-chart.css',
})
export class MonthlyChart {
  readonly months = input.required<MonthlySales[]>();

  protected readonly active = signal<number | null>(null);

  protected readonly ticks = computed(() =>
    axisTicks(Math.max(0, ...this.months().map((month) => Number(month.total_sales)))),
  );
  protected readonly isEmpty = computed(() =>
    this.months().every((month) => month.total_invoices === 0),
  );

  protected percent(value: string | number): number {
    const top = this.ticks().at(-1);
    return top ? (Number(value) / top) * 100 : 0;
  }

  protected describe(month: MonthlySales): string {
    return (
      `${month.month_name} ${month.year}: sales ${formatInr(month.total_sales)}, ` +
      `GST ${formatInr(month.total_gst)}, invoices ${month.total_invoices}`
    );
  }
}
