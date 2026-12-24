import {
  Component,
  inject,
  signal,
  OnInit,
  DestroyRef
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { finalize, forkJoin } from 'rxjs';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import {
  ReportService
} from '../../core/services/report.service';

import {
  SalesReport,
  CustomerReport,
  ProductReport
} from '../../core/models/report.model';


@Component({
  selector: 'app-reports',
  standalone: true,

  imports: [
    CommonModule,
    ReactiveFormsModule
  ],

  templateUrl: './reports.html',
  styleUrl: './reports.scss'
})
export class Reports implements OnInit {

  private fb = inject(FormBuilder);

  private reportService = inject(ReportService);

  private destroyRef = inject(DestroyRef);


  // Report signals

  report = signal<SalesReport | null>(null);

  customerReports = signal<CustomerReport[]>([]);

  productReports = signal<ProductReport[]>([]);


  // Tab management

  activeTab = signal<
    'sales' | 'customers' | 'products'
  >('sales');


  // Loading and error signals

  loading = signal(false);

  exporting = signal(false);

  errorMessage = signal('');

  private today = new Date();


  // Date formatting

  private formatDate(date: Date): string {

    const year = date.getFullYear();

    const month = String(
      date.getMonth() + 1
    ).padStart(2, '0');

    const day = String(
      date.getDate()
    ).padStart(2, '0');

    return `${year}-${month}-${day}`;

  }


  // Report filter form

  reportForm = this.fb.nonNullable.group({

    from_date: [
      this.formatDate(
        new Date(
          this.today.getFullYear(),
          this.today.getMonth(),
          1
        )
      ),
      Validators.required
    ],

    to_date: [
      this.formatDate(this.today),
      Validators.required
    ]

  });


  // Component initialization

  ngOnInit(): void {

    this.reportForm.valueChanges
      .pipe(
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {

        this.report.set(null);

        this.customerReports.set([]);

        this.productReports.set([]);

        this.errorMessage.set('');

      });

    this.generateReport();

  }


  // Switch between report tabs

  setTab(
    tab: 'sales' | 'customers' | 'products'
  ): void {

    this.activeTab.set(tab);

  }


  // Generate all reports

  generateReport(): void {

    if (this.loading() || this.exporting()) {
      return;
    }

    this.errorMessage.set('');

    if (this.reportForm.invalid) {

      this.reportForm.markAllAsTouched();

      this.errorMessage.set(
        'Please select both dates.'
      );

      return;

    }

    const form = this.reportForm.getRawValue();

    if (form.from_date > form.to_date) {

      this.errorMessage.set(
        'From date cannot be after To date.'
      );

      return;

    }

    this.report.set(null);

    this.customerReports.set([]);

    this.productReports.set([]);

    this.loading.set(true);

    this.reportForm.disable({
      emitEvent: false
    });


    forkJoin({

      sales: this.reportService.getSalesReport(
        form.from_date,
        form.to_date
      ),

      customers: this.reportService.getCustomerReport(
        form.from_date,
        form.to_date
      ),

      products: this.reportService.getProductReport(
        form.from_date,
        form.to_date
      )

    })
    .pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => {

        this.loading.set(false);

        this.reportForm.enable({
          emitEvent: false
        });

      })

    )
    .subscribe({

      next: response => {

        this.report.set(response.sales);

        this.customerReports.set(
          response.customers
        );

        this.productReports.set(
          response.products
        );

      },

      error: error => {

        console.error(error);

        this.errorMessage.set(
          'Unable to generate reports.'
        );

      }

    });

  }


  // Download Excel or CSV sales report

  downloadReport(
    format: 'excel' | 'csv'
  ): void {

    const report = this.report();

    if (
      !report ||
      this.loading() ||
      this.exporting() ||
      this.activeTab() !== 'sales'
    ) {
      return;
    }

    this.errorMessage.set('');

    this.exporting.set(true);

    this.reportForm.disable({
      emitEvent: false
    });

    const request = format === 'excel'

      ? this.reportService.exportExcel(
          report.from_date,
          report.to_date
        )

      : this.reportService.exportCsv(
          report.from_date,
          report.to_date
        );

    request
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.exporting.set(false);

          this.reportForm.enable({
            emitEvent: false
          });

        })

      )
      .subscribe({

        next: blob => {

          const url =
            window.URL.createObjectURL(blob);

          const link =
            document.createElement('a');

          const extension =
            format === 'excel' ? 'xlsx' : 'csv';

          link.href = url;

          link.download =
            `Sales_Report_${report.from_date}_` +
            `${report.to_date}.${extension}`;

          document.body.appendChild(link);

          link.click();

          link.remove();

          setTimeout(() => {

            window.URL.revokeObjectURL(url);

          }, 1000);

        },

        error: error => {

          console.error(error);

          this.errorMessage.set(
            'Unable to download report.'
          );

        }

      });

  }

}