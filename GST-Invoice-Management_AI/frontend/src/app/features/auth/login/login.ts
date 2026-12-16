import { Component, inject, signal } from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  Router,
  RouterLink
} from '@angular/router';

import { finalize } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  errorMessage = signal('');
  showPassword = signal(false);

  loginForm = this.fb.nonNullable.group({

    email: [
      '',
      [
        Validators.required,
        Validators.email
      ]
    ],

    password: [
      '',
      Validators.required
    ]

  });

  togglePassword(): void {

    this.showPassword.update(value => !value);

  }

  onSubmit(): void {

    if (this.loading()) {
      return;
    }

    this.errorMessage.set('');

    if (this.loginForm.invalid) {

      this.loginForm.markAllAsTouched();
      return;

    }

    this.loading.set(true);

    const request = this.loginForm.getRawValue();

    this.authService.login(request)
      .pipe(
        finalize(() => this.loading.set(false))
      )
      .subscribe({

        next: () => {

          this.router.navigate(['/dashboard']);

        },

        error: (error) => {

          const detail = error.error?.detail;

          this.errorMessage.set(
            typeof detail === 'string'
              ? detail
              : 'Unable to sign in. Please try again.'
          );

        }

      });

  }

}