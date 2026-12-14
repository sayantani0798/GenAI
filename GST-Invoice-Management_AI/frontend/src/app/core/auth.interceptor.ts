import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

import { environment } from '../../environments/environment';
import { Auth } from './auth';

/** Sends the token to our API only, and returns to login once it is rejected. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(Auth);
  const token = auth.token;

  if (!token || !request.url.startsWith(`${environment.apiUrl}/`)) {
    return next(request);
  }

  return next(request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(
    catchError((error: HttpErrorResponse) => {
      // Several requests can fail together; only the first one logs out.
      if (error.status === 401 && auth.token === token) {
        auth.logout(true);
      }
      return throwError(() => error);
    }),
  );
};
