import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  GstCalculationRequest,
  GstCalculationResponse
} from '../models/gst.model';

@Injectable({
  providedIn: 'root'
})
export class GstService {

  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/gst`;

  calculate(
    request: GstCalculationRequest
  ): Observable<GstCalculationResponse> {

    return this.http.post<GstCalculationResponse>(
      `${this.apiUrl}/calculate`,
      request
    );

  }

}