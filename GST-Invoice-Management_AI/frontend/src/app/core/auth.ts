import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';

import { environment } from '../../environments/environment';

const TOKEN_KEY = 'access_token';

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface UserProfile {
  user_id: number;
  full_name: string;
  email: string;
  role: string;
  is_active: boolean;
}

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  // sessionStorage: the token is dropped when the tab closes.
  get token(): string | null {
    return sessionStorage.getItem(TOKEN_KEY);
  }

  login(email: string, password: string) {
    // A leftover token must not be sent with, or affect, a new sign-in.
    sessionStorage.removeItem(TOKEN_KEY);

    return this.http
      .post<TokenResponse>(`${environment.apiUrl}/auth/login`, { email, password })
      .pipe(tap((response) => sessionStorage.setItem(TOKEN_KEY, response.access_token)));
  }

  profile() {
    return this.http.get<UserProfile>(`${environment.apiUrl}/auth/profile`);
  }

  logout(expired = false): void {
    sessionStorage.removeItem(TOKEN_KEY);
    this.router.navigate(['/login'], { queryParams: expired ? { expired: 1 } : {} });
  }
}
