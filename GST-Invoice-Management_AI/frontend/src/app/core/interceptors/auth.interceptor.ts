import { inject } from '@angular/core';

import {
  HttpInterceptorFn,
  HttpErrorResponse
} from '@angular/common/http';

import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { AuthService } from '../services/auth.service';

import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn =
  (request, next) => {

    const authService = inject(AuthService);
    const router = inject(Router);

    const token = authService.getToken();

    const isApiRequest = request.url.startsWith(
      `${environment.apiUrl}/`
    );

    const isPublicAuthRequest =
      request.url === `${environment.apiUrl}/auth/login` ||
      request.url === `${environment.apiUrl}/auth/register`;

    if (!isApiRequest || isPublicAuthRequest) {
      return next(request);
    }

    if (token) {

      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }

    return next(request).pipe(

      catchError((error: HttpErrorResponse) => {

        if (error.status === 401) {

          authService.logout();

          router.navigate(['/login']);
        }

        return throwError(() => error);
      })

    );
  };