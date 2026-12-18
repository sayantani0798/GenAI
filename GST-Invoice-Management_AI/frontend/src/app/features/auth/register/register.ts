import {
  Component,
  inject,
  signal
} from '@angular/core';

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

import {
  AuthService
} from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class Register {

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  errorMessage = signal('');

  showPassword = signal(false);
  showConfirmPassword = signal(false);

  registerForm = this.fb.nonNullable.group({

    full_name: [
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(100)
      ]
    ],

    email: [
      '',
      [
        Validators.required,
        Validators.email,
        Validators.maxLength(256)
      ]
    ],

    password: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(128)
      ]
    ],

    confirm_password: [
      '',
      Validators.required
    ]

  });

  togglePassword(): void {

    this.showPassword.update(value => !value);

  }

  toggleConfirmPassword(): void {

    this.showConfirmPassword.update(value => !value);

  }

  onSubmit(): void {

    if (this.loading()) {
      return;
    }

    this.errorMessage.set('');

    if (this.registerForm.invalid) {

      this.registerForm.markAllAsTouched();

      this.errorMessage.set(
        'Please complete all fields correctly.'
      );

      return;

    }

    const form = this.registerForm.getRawValue();

    if (form.password !== form.confirm_password) {

      this.errorMessage.set(
        'Passwords do not match.'
      );

      return;

    }

    if (form.full_name.trim().length < 2) {

      this.errorMessage.set(
        'Please enter a valid full name.'
      );

      return;

    }

    const request = {

      full_name: form.full_name.trim(),
      email: form.email.trim(),
      password: form.password

    };

    this.loading.set(true);

    this.authService.register(request)
      .pipe(
        finalize(() => this.loading.set(false))
      )
      .subscribe({

        next: () => {

          this.router.navigate(['/login']);

        },

        error: error => {

          const detail = error.error?.detail;

          this.errorMessage.set(
            typeof detail === 'string'
              ? detail
              : 'Registration failed. Please try again.'
          );

        }

      });

  }

}