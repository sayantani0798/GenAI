import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  Product,
  ProductRequest
} from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/products`;

  getAll(
    skip: number = 0,
    limit: number = 10
  ): Observable<Product[]> {

    return this.http.get<Product[]>(
      this.apiUrl,
      { params: { skip, limit } }
    );

  }

  getById(id: number): Observable<Product> {

    return this.http.get<Product>(
      `${this.apiUrl}/${id}`
    );

  }

  create(
    product: ProductRequest
  ): Observable<Product> {

    return this.http.post<Product>(
      this.apiUrl,
      product
    );

  }

  update(
    id: number,
    product: ProductRequest
  ): Observable<Product> {

    return this.http.put<Product>(
      `${this.apiUrl}/${id}`,
      product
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
  ): Observable<Product[]> {

    return this.http.get<Product[]>(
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

  getLowStock(
    threshold: number = 10
  ): Observable<Product[]> {

    return this.http.get<Product[]>(
      `${this.apiUrl}/low-stock`,
      { params: { threshold } }
    );

  }

}