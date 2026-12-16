import {
  Component,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import {
  InvoiceService
} from '../../core/services/invoice.service';

import {
  Invoice
} from '../../core/models/invoice.model';

@Component({
  selector: 'app-invoices',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './invoices.html',
  styleUrl: './invoices.scss'
})
export class Invoices implements OnInit {

  private invoiceService = inject(InvoiceService);

  invoices = signal<Invoice[]>([]);
  loading = signal(false);
  errorMessage = signal('');

  ngOnInit(): void {
    this.loadInvoices();
  }

  loadInvoices(): void {

    if (this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    this.invoiceService.getAll(0, 100)
      .pipe(
        finalize(() => this.loading.set(false))
      )
      .subscribe({

        next: response => {
          this.invoices.set(response);
        },

        error: () => {

          this.invoices.set([]);

          this.errorMessage.set(
            'Unable to load invoices.'
          );

        }

      });

  }

}