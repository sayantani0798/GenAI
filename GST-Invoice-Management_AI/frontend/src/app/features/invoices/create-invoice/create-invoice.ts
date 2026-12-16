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

import {
  Router,
  RouterLink
} from '@angular/router';

import {
  EMPTY,
  expand,
  reduce,
  finalize,
  forkJoin,
  Observable
} from 'rxjs';

import {
  CustomerService
} from '../../../core/services/customer.service';

import {
  ProductService
} from '../../../core/services/product.service';

import {
  InvoiceService
} from '../../../core/services/invoice.service';

import {
  Customer
} from '../../../core/models/customer.model';

import {
  Product
} from '../../../core/models/product.model';

import {
  InvoiceRequest,
  InvoicePreview
} from '../../../core/models/invoice.model';

@Component({
  selector: 'app-create-invoice',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './create-invoice.html',
  styleUrl: './create-invoice.scss'
})
export class CreateInvoice implements OnInit {

  private fb = inject(FormBuilder);

  private customerService = inject(CustomerService);
  private productService = inject(ProductService);
  private invoiceService = inject(InvoiceService);
  private router = inject(Router);

  customers = signal<Customer[]>([]);
  products = signal<Product[]>([]);

  loading = signal(false);
  previewLoading = signal(false);
  saving = signal(false);

  errorMessage = signal('');

  previewData = signal<InvoicePreview | null>(null);

  invoiceForm = this.fb.nonNullable.group({

    customer_id: [
      0,
      [Validators.required, Validators.min(1)]
    ],

    place_of_supply_state_code: [
      '',
      [
        Validators.required,
        Validators.pattern(/^\d{2}$/)
      ]
    ],

    items: this.fb.array([
      this.createItem()
    ])

  });

  get items() {
    return this.invoiceForm.controls.items;
  }

  ngOnInit(): void {

    this.loadMasterData();

    this.invoiceForm.valueChanges.subscribe(() => {
      this.previewData.set(null);
    });

  }

  private loadAll<T>(
    fetchPage: (
      skip: number,
      limit: number
    ) => Observable<T[]>
  ): Observable<T[]> {

    const limit = 100;
    let skip = 0;

    return fetchPage(skip, limit).pipe(

      expand(page => {

        if (page.length < limit) {
          return EMPTY;
        }

        skip += limit;

        return fetchPage(skip, limit);

      }),

      reduce(
        (all: T[], page: T[]) => [...all, ...page],
        [] as T[]
      )

    );

  }

  loadMasterData(): void {

    this.loading.set(true);
    this.errorMessage.set('');

    forkJoin({

      customers: this.loadAll(
        (skip, limit) =>
          this.customerService.getAll(skip, limit)
      ),

      products: this.loadAll(
        (skip, limit) =>
          this.productService.getAll(skip, limit)
      )

    })
    .pipe(
      finalize(() => this.loading.set(false))
    )
    .subscribe({

      next: response => {

        this.customers.set(response.customers);
        this.products.set(response.products);

      },

      error: error => {

        this.errorMessage.set(
          this.getErrorMessage(
            error,
            'Unable to load customers and products.'
          )
        );

      }

    });

  }

  createItem() {

    return this.fb.nonNullable.group({

      product_id: [
        0,
        [
          Validators.required,
          Validators.min(1)
        ]
      ],

      quantity: [
        1,
        [
          Validators.required,
          Validators.min(1),
          Validators.max(1000000),
          Validators.pattern(/^\d+$/)
        ]
      ]

    });

  }

  addItem(): void {

    if (
      this.saving() ||
      this.previewLoading() ||
      this.items.length >= 100
    ) {
      return;
    }

    this.items.push(this.createItem());

  }

  removeItem(index: number): void {

    if (
      this.items.length > 1 &&
      !this.saving() &&
      !this.previewLoading()
    ) {

      this.items.removeAt(index);

    }

  }

  onCustomerChange(): void {

    const customerId =
      this.invoiceForm.controls.customer_id.value;

    const customer = this.customers().find(
      item => item.customer_id === customerId
    );

    this.invoiceForm.controls
      .place_of_supply_state_code
      .setValue(customer?.state_code ?? '');

  }

  getProduct(id: number): Product | undefined {

    return this.products().find(
      product => product.product_id === id
    );

  }

  private buildRequest(): InvoiceRequest | null {

    this.errorMessage.set('');

    if (this.invoiceForm.invalid) {

      this.invoiceForm.markAllAsTouched();

      this.errorMessage.set(
        'Please complete all required fields.'
      );

      return null;

    }

    const request = this.invoiceForm.getRawValue();

    const selectedIds = new Set<number>();

    for (const item of request.items) {

      if (selectedIds.has(item.product_id)) {

        this.errorMessage.set(
          'Duplicate products are not allowed.'
        );

        return null;

      }

      selectedIds.add(item.product_id);

      const product = this.getProduct(item.product_id);

      if (!product) {

        this.errorMessage.set(
          'Please select a valid product.'
        );

        return null;

      }

      if (item.quantity > product.stock_quantity) {

        this.errorMessage.set(
          `Insufficient stock for ${product.product_name}. ` +
          `Available: ${product.stock_quantity}`
        );

        return null;

      }

    }

    return request;

  }

  previewInvoice(): void {

    if (
      this.loading() ||
      this.previewLoading() ||
      this.saving()
    ) {
      return;
    }

    this.previewData.set(null);

    const request = this.buildRequest();

    if (!request) {
      return;
    }

    this.previewLoading.set(true);
    this.invoiceForm.disable();

    this.invoiceService.preview(request)
      .pipe(

        finalize(() => {

          this.previewLoading.set(false);

          this.invoiceForm.enable({
            emitEvent: false
          });

        })

      )
      .subscribe({

        next: response => {
          this.previewData.set(response);
        },

        error: error => {

          this.errorMessage.set(
            this.getErrorMessage(
              error,
              'Unable to preview invoice.'
            )
          );

        }

      });

  }

  generateInvoice(): void {

    if (
      this.loading() ||
      this.saving() ||
      this.previewLoading() ||
      !this.previewData()
    ) {
      return;
    }

    const request = this.buildRequest();

    if (!request) {
      return;
    }

    const confirmed = window.confirm(
      'Generate this invoice and deduct product stock?'
    );

    if (!confirmed) {
      return;
    }

    this.saving.set(true);
    this.invoiceForm.disable({
      emitEvent: false
    });

    this.invoiceService.create(request)
      .pipe(

        finalize(() => {

          this.saving.set(false);

          this.invoiceForm.enable({
            emitEvent: false
          });

        })

      )
      .subscribe({

        next: invoice => {

          window.alert(
            `Invoice ${invoice.invoice_number} created successfully.`
          );

          this.router.navigate(['/invoices']);

        },

        error: error => {

          this.previewData.set(null);

          this.errorMessage.set(
            this.getErrorMessage(
              error,
              'Unable to confirm invoice creation. Check the invoice list before retrying.'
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