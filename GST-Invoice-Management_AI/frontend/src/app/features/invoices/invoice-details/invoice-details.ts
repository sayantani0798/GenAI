import {
  Component,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  ActivatedRoute,
  RouterLink
} from '@angular/router';

import { finalize } from 'rxjs';

import {
  InvoiceService
} from '../../../core/services/invoice.service';

import {
  CustomerService
} from '../../../core/services/customer.service';

import {
  AuthService
} from '../../../core/services/auth.service';

import {
  Invoice,
  PaymentStatus
} from '../../../core/models/invoice.model';

import {
  Customer
} from '../../../core/models/customer.model';

@Component({
  selector: 'app-invoice-details',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink
  ],
  templateUrl: './invoice-details.html',
  styleUrl: './invoice-details.scss'
})
export class InvoiceDetails implements OnInit {

  private route = inject(ActivatedRoute);

  private invoiceService = inject(InvoiceService);
  private customerService = inject(CustomerService);
  private authService = inject(AuthService);

  invoice = signal<Invoice | null>(null);
  customer = signal<Customer | null>(null);

  loading = signal(false);
  downloading = signal(false);
  updating = signal(false);

  isAdmin = signal(false);

  errorMessage = signal('');
  successMessage = signal('');
  customerWarning = signal('');

  selectedStatus = signal<PaymentStatus>('Pending');

  paymentStatuses: PaymentStatus[] = [
    'Pending',
    'Paid',
    'Partially Paid'
  ];

  invoiceId = 0;

  ngOnInit(): void {

    this.invoiceId = Number(
      this.route.snapshot.paramMap.get('id')
    );

    if (
      !Number.isSafeInteger(this.invoiceId) ||
      this.invoiceId <= 0
    ) {

      this.errorMessage.set('Invalid invoice ID.');
      return;

    }

    this.loadProfile();
    this.loadInvoice();

  }

  loadProfile(): void {

    this.authService.getProfile().subscribe({

      next: user => {

        this.isAdmin.set(user.role === 'Admin');

      },

      error: () => {

        this.isAdmin.set(false);

      }

    });

  }

  loadInvoice(): void {

    if (this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');
    this.customerWarning.set('');

    this.invoiceService.getById(this.invoiceId)
      .pipe(
        finalize(() => this.loading.set(false))
      )
      .subscribe({

        next: response => {

          this.invoice.set(response);

          this.selectedStatus.set(
            response.payment_status
          );

          this.loadCustomer(response.customer_id);

        },

        error: error => {

          this.invoice.set(null);

          this.errorMessage.set(
            this.getErrorMessage(
              error,
              'Unable to load invoice details.'
            )
          );

        }

      });

  }

  loadCustomer(customerId: number): void {

    this.customer.set(null);

    this.customerService.getById(customerId)
      .subscribe({

        next: response => {

          this.customer.set(response);

        },

        error: () => {

          this.customerWarning.set(
            'Customer details could not be loaded.'
          );

        }

      });

  }

  updatePaymentStatus(): void {

    const invoice = this.invoice();

    if (
      !invoice ||
      !this.isAdmin() ||
      this.updating()
    ) {
      return;
    }

    if (
      this.selectedStatus() === invoice.payment_status
    ) {

      this.errorMessage.set(
        'Please select a different payment status.'
      );

      return;

    }

    const confirmed = window.confirm(
      'Are you sure you want to update the payment status?'
    );

    if (!confirmed) {
      return;
    }

    this.updating.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.invoiceService.updatePaymentStatus(
      invoice.invoice_id,
      {
        payment_status: this.selectedStatus()
      }
    )
    .pipe(
      finalize(() => this.updating.set(false))
    )
    .subscribe({

      next: response => {

        this.invoice.set(response);

        this.selectedStatus.set(
          response.payment_status
        );

        this.successMessage.set(
          'Payment status updated successfully.'
        );

      },

      error: error => {

        this.errorMessage.set(
          this.getErrorMessage(
            error,
            'Unable to update payment status.'
          )
        );

      }

    });

  }

  downloadPdf(): void {

    const invoice = this.invoice();

    if (
      !invoice ||
      this.downloading() ||
      this.updating()
    ) {
      return;
    }

    this.downloading.set(true);
    this.errorMessage.set('');

    this.invoiceService.downloadPdf(
      invoice.invoice_id
    )
    .pipe(
      finalize(() => this.downloading.set(false))
    )
    .subscribe({

      next: blob => {

        const url = window.URL.createObjectURL(blob);

        const link = document.createElement('a');

        link.href = url;

        const safeName = invoice.invoice_number
          .replace(/[^a-zA-Z0-9_-]/g, '_');

        link.download = `${safeName}.pdf`;

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => {
          window.URL.revokeObjectURL(url);
        }, 1000);

      },

      error: () => {

        this.errorMessage.set(
          'Unable to download invoice PDF.'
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