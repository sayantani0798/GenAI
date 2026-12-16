import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  DashboardSummary,
  MonthlySales,
  PaymentStatus,
  TopProduct,
  TopCustomer,
  LowStockProduct,
  RecentInvoice,
  GstSummary
} from '../models/dashboard.model';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/dashboard`;

  getSummary(): Observable<DashboardSummary> {

    return this.http.get<DashboardSummary>(
      `${this.apiUrl}/summary`
    );

  }

  getMonthlySales(
    year: number = new Date().getFullYear()
  ): Observable<MonthlySales[]> {

    return this.http.get<MonthlySales[]>(
      `${this.apiUrl}/monthly-sales`,
      { params: { year } }
    );

  }

  getPaymentStatus(): Observable<PaymentStatus[]> {

    return this.http.get<PaymentStatus[]>(
      `${this.apiUrl}/payment-status`
    );

  }

  getTopProducts(
    limit: number = 5
  ): Observable<TopProduct[]> {

    return this.http.get<TopProduct[]>(
      `${this.apiUrl}/top-products`,
      { params: { limit } }
    );

  }

  getTopCustomers(
    limit: number = 5
  ): Observable<TopCustomer[]> {

    return this.http.get<TopCustomer[]>(
      `${this.apiUrl}/top-customers`,
      { params: { limit } }
    );

  }

  getLowStock(
    threshold: number = 10
  ): Observable<LowStockProduct[]> {

    return this.http.get<LowStockProduct[]>(
      `${this.apiUrl}/low-stock`,
      { params: { threshold } }
    );

  }

  getRecentInvoices(
    limit: number = 10
  ): Observable<RecentInvoice[]> {

    return this.http.get<RecentInvoice[]>(
      `${this.apiUrl}/recent-invoices`,
      { params: { limit } }
    );

  }

  getGstSummary(): Observable<GstSummary> {

    return this.http.get<GstSummary>(
      `${this.apiUrl}/gst-summary`
    );

  }

}