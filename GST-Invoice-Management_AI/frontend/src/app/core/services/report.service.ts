import {
  Injectable,
  inject
} from '@angular/core';

import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import { Observable } from 'rxjs';

import {
  environment
} from '../../../environments/environment';

import {
  SalesReport,
  CustomerReport,
  ProductReport
} from '../models/report.model';


@Injectable({
  providedIn: 'root'
})
export class ReportService {

  private http = inject(HttpClient);

  private apiUrl =
    `${environment.apiUrl}/reports`;


  private getParams(
    fromDate: string,
    toDate: string
  ): HttpParams {

    return new HttpParams()
      .set('from_date', fromDate)
      .set('to_date', toDate);

  }


  getSalesReport(
    fromDate: string,
    toDate: string
  ): Observable<SalesReport> {

    return this.http.get<SalesReport>(
      `${this.apiUrl}/sales`,
      {
        params: this.getParams(
          fromDate,
          toDate
        )
      }
    );

  }


  getCustomerReport(
    fromDate: string,
    toDate: string
  ): Observable<CustomerReport[]> {

    return this.http.get<CustomerReport[]>(
      `${this.apiUrl}/customers`,
      {
        params: this.getParams(
          fromDate,
          toDate
        )
      }
    );

  }


  getProductReport(
    fromDate: string,
    toDate: string
  ): Observable<ProductReport[]> {

    return this.http.get<ProductReport[]>(
      `${this.apiUrl}/products`,
      {
        params: this.getParams(
          fromDate,
          toDate
        )
      }
    );

  }


  exportExcel(
    fromDate: string,
    toDate: string
  ): Observable<Blob> {

    return this.http.get(
      `${this.apiUrl}/sales/export/excel`,
      {
        params: this.getParams(
          fromDate,
          toDate
        ),
        responseType: 'blob'
      }
    );

  }


  exportCsv(
    fromDate: string,
    toDate: string
  ): Observable<Blob> {

    return this.http.get(
      `${this.apiUrl}/sales/export/csv`,
      {
        params: this.getParams(
          fromDate,
          toDate
        ),
        responseType: 'blob'
      }
    );

  }

}