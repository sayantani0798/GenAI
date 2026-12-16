import {
  MonthlySalesChart
} from '../../shared/components/monthly-sales-chart/monthly-sales-chart';

import {
  PaymentStatusChart
} from '../../shared/components/payment-status-chart/payment-status-chart';

import {
  Component,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { forkJoin, finalize } from 'rxjs';



import { DashboardService } from '../../core/services/dashboard.service';

import {
  DashboardSummary,
  MonthlySales,
  PaymentStatus,
  TopProduct,
  TopCustomer,
  LowStockProduct,
  RecentInvoice,
  GstSummary
} from '../../core/models/dashboard.model';



@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MonthlySalesChart,
    PaymentStatusChart
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {

  private dashboardService = inject(DashboardService);

  loading = signal(false);
  errorMessage = signal('');

  summary = signal<DashboardSummary | null>(null);

  monthlySales = signal<MonthlySales[]>([]);
  paymentStatus = signal<PaymentStatus[]>([]);

  topProducts = signal<TopProduct[]>([]);
  topCustomers = signal<TopCustomer[]>([]);

  lowStock = signal<LowStockProduct[]>([]);
  recentInvoices = signal<RecentInvoice[]>([]);

  gstSummary = signal<GstSummary | null>(null);

  selectedYear = signal(new Date().getFullYear());

  ngOnInit(): void {

    this.loadDashboard();

  }

  loadDashboard(): void {

    if (this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    forkJoin({

      summary: this.dashboardService.getSummary(),

      monthlySales: this.dashboardService.getMonthlySales(
        this.selectedYear()
      ),

      paymentStatus: this.dashboardService.getPaymentStatus(),

      topProducts: this.dashboardService.getTopProducts(),

      topCustomers: this.dashboardService.getTopCustomers(),

      lowStock: this.dashboardService.getLowStock(),

      recentInvoices: this.dashboardService.getRecentInvoices(),

      gstSummary: this.dashboardService.getGstSummary()

    })
    .pipe(
      finalize(() => this.loading.set(false))
    )
    .subscribe({

      next: (response) => {

        this.summary.set(response.summary);

        this.monthlySales.set(response.monthlySales);
        this.paymentStatus.set(response.paymentStatus);

        this.topProducts.set(response.topProducts);
        this.topCustomers.set(response.topCustomers);

        this.lowStock.set(response.lowStock);
        this.recentInvoices.set(response.recentInvoices);

        this.gstSummary.set(response.gstSummary);

      },

      error: (error) => {

        console.error('Dashboard API error:', error);

        this.errorMessage.set(
          'Unable to load dashboard data. Please try again.'
        );

      }

    });

  }

}