import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  Invoice,
  InvoiceRequest,
  InvoicePreview,
  PaymentStatusRequest
} from '../models/invoice.model';

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {

  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/invoices`;

  getAll(
    skip: number = 0,
    limit: number = 20
  ): Observable<Invoice[]> {

    return this.http.get<Invoice[]>(
      this.apiUrl,
      { params: { skip, limit } }
    );

  }

  getById(id: number): Observable<Invoice> {

    return this.http.get<Invoice>(
      `${this.apiUrl}/${id}`
    );

  }

  preview(
    request: InvoiceRequest
  ): Observable<InvoicePreview> {

    return this.http.post<InvoicePreview>(
      `${this.apiUrl}/preview`,
      request
    );

  }

  create(
    request: InvoiceRequest
  ): Observable<Invoice> {

    return this.http.post<Invoice>(
      this.apiUrl,
      request
    );

  }

  search(
    keyword: string,
    skip: number = 0,
    limit: number = 20
  ): Observable<Invoice[]> {

    return this.http.get<Invoice[]>(
      `${this.apiUrl}/search`,
      {
        params: { keyword, skip, limit }
      }
    );

  }

  getByCustomer(
    customerId: number
  ): Observable<Invoice[]> {

    return this.http.get<Invoice[]>(
      `${this.apiUrl}/customer/${customerId}`
    );

  }

  updatePaymentStatus(
    id: number,
    request: PaymentStatusRequest
  ): Observable<Invoice> {

    return this.http.patch<Invoice>(
      `${this.apiUrl}/${id}/payment-status`,
      request
    );

  }

  downloadPdf(id: number): Observable<Blob> {

    return this.http.get(
      `${this.apiUrl}/${id}/pdf`,
      { responseType: 'blob' }
    );

  }

}