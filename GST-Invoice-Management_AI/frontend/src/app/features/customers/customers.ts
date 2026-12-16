import {
  Component,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { finalize } from 'rxjs';

import {
  CustomerService
} from '../../core/services/customer.service';

import {
  AuthService
} from '../../core/services/auth.service';

import {
  Customer,
  CustomerRequest
} from '../../core/models/customer.model';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './customers.html',
  styleUrl: './customers.scss'
})
export class Customers implements OnInit {

  private customerService = inject(CustomerService);
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);

  customers = signal<Customer[]>([]);

  loading = signal(false);
  saving = signal(false);

  showForm = signal(false);
  isAdmin = signal(false);

  editingId = signal<number | null>(null);

  errorMessage = signal('');
  successMessage = signal('');

  currentPage = signal(1);
  hasNextPage = signal(false);

  pageSize = 10;

  searchKeyword = signal('');

  customerForm = this.fb.nonNullable.group({

    customer_name: [
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(150)
      ]
    ],

    email: [
      '',
      [
        Validators.email,
        Validators.maxLength(256)
      ]
    ],

    phone: [
      '',
      Validators.maxLength(20)
    ],

    gstin: [
      '',
      Validators.pattern(
        /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/
      )
    ],

    address: [
      '',
      Validators.maxLength(500)
    ],

    state_code: [
      '',
      [
        Validators.required,
        Validators.pattern(/^[0-9]{2}$/)
      ]
    ]

  });

  ngOnInit(): void {

    this.authService.getProfile().subscribe({

      next: user => {
        this.isAdmin.set(user.role === 'Admin');
      },

      error: () => {
        this.isAdmin.set(false);
      }

    });

    this.loadCustomers();

  }

  loadCustomers(): void {

    if (this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    const skip =
      (this.currentPage() - 1) * this.pageSize;

    const keyword = this.searchKeyword().trim();

    const request = keyword

      ? this.customerService.search(
          keyword,
          skip,
          this.pageSize + 1
        )

      : this.customerService.getAll(
          skip,
          this.pageSize + 1
        );

    request.pipe(

      finalize(() => this.loading.set(false))

    ).subscribe({

      next: response => {

        this.hasNextPage.set(
          response.length > this.pageSize
        );

        this.customers.set(
          response.slice(0, this.pageSize)
        );

      },

      error: error => {

        this.customers.set([]);
        this.hasNextPage.set(false);

        this.errorMessage.set(
          this.getErrorMessage(
            error,
            'Unable to load customers.'
          )
        );

      }

    });

  }

  search(value: string): void {

    if (this.loading() || this.saving()) {
      return;
    }

    this.searchKeyword.set(value);
    this.currentPage.set(1);

    this.loadCustomers();

  }

  nextPage(): void {

    if (
      this.hasNextPage() &&
      !this.loading() &&
      !this.saving()
    ) {

      this.currentPage.update(page => page + 1);

      this.loadCustomers();

    }

  }

  previousPage(): void {

    if (
      this.currentPage() > 1 &&
      !this.loading() &&
      !this.saving()
    ) {

      this.currentPage.update(page => page - 1);

      this.loadCustomers();

    }

  }

  openAddForm(): void {

    if (!this.isAdmin() || this.saving()) {
      return;
    }

    this.editingId.set(null);

    this.customerForm.reset();

    this.errorMessage.set('');
    this.successMessage.set('');

    this.showForm.set(true);

  }

  editCustomer(customer: Customer): void {

    if (!this.isAdmin() || this.saving()) {
      return;
    }

    this.editingId.set(customer.customer_id);

    this.customerForm.patchValue({

      customer_name: customer.customer_name,
      email: customer.email ?? '',
      phone: customer.phone ?? '',
      gstin: customer.gstin ?? '',
      address: customer.address ?? '',
      state_code: customer.state_code

    });

    this.errorMessage.set('');
    this.successMessage.set('');

    this.showForm.set(true);

  }

  closeForm(): void {

    if (this.saving()) {
      return;
    }

    this.showForm.set(false);
    this.editingId.set(null);

    this.customerForm.reset();

  }

  saveCustomer(): void {

    if (
      !this.isAdmin() ||
      this.saving() ||
      this.loading()
    ) {
      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('');

    const gstinControl =
      this.customerForm.controls.gstin;

    gstinControl.setValue(
      gstinControl.value.trim().toUpperCase()
    );

    if (this.customerForm.invalid) {

      this.customerForm.markAllAsTouched();
      return;

    }

    const form = this.customerForm.getRawValue();

    const request: CustomerRequest = {

      customer_name: form.customer_name.trim(),
      email: form.email.trim() || null,
      phone: form.phone.trim() || null,
      gstin: form.gstin || null,
      address: form.address.trim() || null,
      state_code: form.state_code

    };

    if (request.customer_name.length < 2) {

      this.errorMessage.set(
        'Please enter a valid customer name.'
      );

      return;

    }

    if (
      request.gstin &&
      request.gstin.substring(0, 2) !== request.state_code
    ) {

      this.errorMessage.set(
        'GSTIN must match the customer state code.'
      );

      return;

    }

    this.saving.set(true);

    const id = this.editingId();

    const operation = id !== null

      ? this.customerService.update(id, request)

      : this.customerService.create(request);

    operation.pipe(

      finalize(() => this.saving.set(false))

    ).subscribe({

      next: () => {

        this.successMessage.set(

          id !== null

            ? 'Customer updated successfully.'

            : 'Customer added successfully.'

        );

        this.showForm.set(false);
        this.editingId.set(null);

        this.customerForm.reset();

        this.currentPage.set(1);

        this.loadCustomers();

      },

      error: error => {

        this.errorMessage.set(
          this.getErrorMessage(
            error,
            'Unable to save customer.'
          )
        );

      }

    });

  }

  deleteCustomer(customer: Customer): void {

    if (
      !this.isAdmin() ||
      this.saving() ||
      this.loading()
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Delete customer "${customer.customer_name}"?`
    );

    if (!confirmed) {
      return;
    }

    this.saving.set(true);

    this.errorMessage.set('');
    this.successMessage.set('');

    this.customerService
      .delete(customer.customer_id)
      .pipe(
        finalize(() => this.saving.set(false))
      )
      .subscribe({

        next: () => {

          this.successMessage.set(
            'Customer deleted successfully.'
          );

          if (
            this.customers().length === 1 &&
            this.currentPage() > 1
          ) {

            this.currentPage.update(page => page - 1);

          }

          this.loadCustomers();

        },

        error: error => {

          this.errorMessage.set(
            this.getErrorMessage(
              error,
              'Unable to delete customer.'
            )
          );

        }

      });

  }

  private getErrorMessage(
    error: any,
    fallback: string
  ): string {

    const detail = error.error?.detail;

    if (typeof detail === 'string') {
      return detail;
    }

    if (Array.isArray(detail)) {

      return detail
        .map(item => item.msg)
        .join(', ');

    }

    return fallback;

  }

}