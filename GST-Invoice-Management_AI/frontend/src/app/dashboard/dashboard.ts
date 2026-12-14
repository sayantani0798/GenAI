import { DatePipe, DecimalPipe, NgTemplateOutlet } from '@angular/common';
import { Component, DestroyRef, WritableSignal, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, Subscription } from 'rxjs';

import { Auth, UserProfile } from '../core/auth';
import { BarList, BarRow } from './bar-list';
import {
  DashboardApi,
  GstSummary,
  LowStock,
  MonthlySales,
  PaymentStatus,
  RecentInvoice,
  Summary,
  TopCustomer,
  TopProduct,
} from './dashboard-api';
import { InrPipe, formatInr } from './inr';
import { MonthlyChart } from './monthly-chart';

/** Each card loads on its own, so one failing request does not blank the page. */
interface Section<T> {
  data: T | null;
  loading: boolean;
  failed: boolean;
}

const section = <T>() => signal<Section<T>>({ data: null, loading: true, failed: false });

const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? '' : 's'}`;

@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, DecimalPipe, NgTemplateOutlet, InrPipe, BarList, MonthlyChart],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly api = inject(DashboardApi);
  private readonly auth = inject(Auth);
  private readonly destroyRef = inject(DestroyRef);
  private monthlyRequest?: Subscription;

  protected readonly user = signal<UserProfile | null>(null);

  protected readonly summary = section<Summary>();
  protected readonly monthly = section<MonthlySales[]>();
  protected readonly payments = section<PaymentStatus[]>();
  protected readonly products = section<TopProduct[]>();
  protected readonly customers = section<TopCustomer[]>();
  protected readonly lowStock = section<LowStock[]>();
  protected readonly invoices = section<RecentInvoice[]>();
  protected readonly gst = section<GstSummary>();

  // The API groups months in UTC, so "this year" is the UTC year too.
  private readonly currentYear = new Date().getUTCFullYear();
  protected readonly years = Array.from({ length: 5 }, (_, i) => this.currentYear - i);
  protected readonly year = signal(this.currentYear);
  protected readonly monthlyAsTable = signal(false);

  protected readonly paymentRows = computed<BarRow[]>(() =>
    (this.payments().data ?? []).map((row) => ({
      label: row.payment_status,
      detail: plural(row.total_invoices, 'invoice'),
      value: Number(row.total_amount),
      valueText: formatInr(row.total_amount),
    })),
  );
  protected readonly productRows = computed<BarRow[]>(() =>
    (this.products().data ?? []).map((row) => ({
      label: row.product_name,
      detail: `${formatInr(row.total_sales)} sales incl. GST`,
      value: row.total_quantity,
      valueText: plural(row.total_quantity, 'unit'),
    })),
  );
  protected readonly customerRows = computed<BarRow[]>(() =>
    (this.customers().data ?? []).map((row) => ({
      label: row.customer_name,
      detail: plural(row.total_invoices, 'invoice'),
      value: Number(row.total_sales),
      valueText: formatInr(row.total_sales),
    })),
  );

  constructor() {
    this.auth
      .profile()
      .pipe(takeUntilDestroyed())
      // The name is optional decoration; the cards report real failures.
      .subscribe({ next: (user) => this.user.set(user), error: () => {} });

    this.refresh();
  }

  protected refresh(): void {
    this.load(this.summary, this.api.summary());
    this.load(this.payments, this.api.paymentStatus());
    this.load(this.products, this.api.topProducts());
    this.load(this.customers, this.api.topCustomers());
    this.load(this.lowStock, this.api.lowStock());
    this.load(this.invoices, this.api.recentInvoices());
    this.load(this.gst, this.api.gstSummary());
    this.loadMonthly();
  }

  protected selectYear(value: string): void {
    this.year.set(Number(value));
    this.loadMonthly();
  }

  protected logout(): void {
    this.auth.logout();
  }

  private loadMonthly(): void {
    // Drop a slower earlier request so it cannot overwrite the chosen year.
    this.monthlyRequest?.unsubscribe();
    this.monthlyRequest = this.load(this.monthly, this.api.monthlySales(this.year()));
  }

  private load<T>(target: WritableSignal<Section<T>>, request: Observable<T>): Subscription {
    target.update((state) => ({ ...state, loading: true, failed: false }));

    return request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data) => target.set({ data, loading: false, failed: false }),
      error: () => target.set({ data: null, loading: false, failed: true }),
    });
  }
}
