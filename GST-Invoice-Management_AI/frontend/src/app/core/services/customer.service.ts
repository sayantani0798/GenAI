import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  Customer,
  CustomerRequest
} from '../models/customer.model';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {

  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/customers`;

  getAll(
    skip: number = 0,
    limit: number = 10
  ): Observable<Customer[]> {

    return this.http.get<Customer[]>(
      this.apiUrl,
      { params: { skip, limit } }
    );

  }

  getById(id: number): Observable<Customer> {

    return this.http.get<Customer>(
      `${this.apiUrl}/${id}`
    );

  }

  create(
    customer: CustomerRequest
  ): Observable<Customer> {

    return this.http.post<Customer>(
      this.apiUrl,
      customer
    );

  }

  update(
    id: number,
    customer: CustomerRequest
  ): Observable<Customer> {

    return this.http.put<Customer>(
      `${this.apiUrl}/${id}`,
      customer
    );

  }

  delete(id: number): Observable<unknown> {

    return this.http.delete(
      `${this.apiUrl}/${id}`
    );

  }

  search(
    keyword: string,
    skip: number = 0,
    limit: number = 10
  ): Observable<Customer[]> {

    return this.http.get<Customer[]>(
      `${this.apiUrl}/search`,
      {
        params: {
          keyword,
          skip,
          limit
        }
      }
    );

  }

}