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
  ProductService
} from '../../core/services/product.service';

import {
  AuthService
} from '../../core/services/auth.service';

import {
  Product,
  ProductRequest
} from '../../core/models/product.model';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './products.html',
  styleUrl: './products.scss'
})
export class Products implements OnInit {

  private productService = inject(ProductService);
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);

  products = signal<Product[]>([]);

  loading = signal(false);
  saving = signal(false);

  showForm = signal(false);
  isAdmin = signal(false);

  editingId = signal<number | null>(null);

  errorMessage = signal('');
  successMessage = signal('');

  currentPage = signal(1);
  hasNextPage = signal(false);

  searchKeyword = signal('');

  pageSize = 10;

  gstRates = [0, 3, 5, 12, 18, 28, 40];

  productForm = this.fb.nonNullable.group({

    product_name: [
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(150)
      ]
    ],

    description: [
      '',
      Validators.maxLength(500)
    ],

    hsn_code: [
      '',
      Validators.pattern(
        /^(\d{4}|\d{6}|\d{8})$/
      )
    ],

    price: [
      0,
      [
        Validators.required,
        Validators.min(0),
        Validators.pattern(/^\d+(\.\d{1,2})?$/)
      ]
    ],

    gst_percentage: [
      18,
      [
        Validators.required,
        Validators.min(0),
        Validators.max(100),
        Validators.pattern(/^\d+(\.\d{1,2})?$/)
      ]
    ],

    stock_quantity: [
      0,
      [
        Validators.required,
        Validators.min(0),
        Validators.max(2147483647),
        Validators.pattern(/^\d+$/)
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

    this.loadProducts();

  }

  loadProducts(): void {

    if (this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    const skip =
      (this.currentPage() - 1) * this.pageSize;

    const keyword = this.searchKeyword().trim();

    const request = keyword

      ? this.productService.search(
          keyword,
          skip,
          this.pageSize + 1
        )

      : this.productService.getAll(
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

        this.products.set(
          response.slice(0, this.pageSize)
        );

      },

      error: error => {

        this.products.set([]);
        this.hasNextPage.set(false);

        this.errorMessage.set(
          this.getErrorMessage(
            error,
            'Unable to load products.'
          )
        );

      }

    });

  }

  search(value: string): void {

    if (this.loading() || this.saving()) {
      return;
    }

    this.searchKeyword.set(value.trim());
    this.currentPage.set(1);

    this.loadProducts();

  }

  nextPage(): void {

    if (
      this.hasNextPage() &&
      !this.loading() &&
      !this.saving()
    ) {

      this.currentPage.update(page => page + 1);
      this.loadProducts();

    }

  }

  previousPage(): void {

    if (
      this.currentPage() > 1 &&
      !this.loading() &&
      !this.saving()
    ) {

      this.currentPage.update(page => page - 1);
      this.loadProducts();

    }

  }

  openAddForm(): void {

    if (!this.isAdmin() || this.saving()) {
      return;
    }

    this.editingId.set(null);

    this.productForm.reset({

      product_name: '',
      description: '',
      hsn_code: '',
      price: 0,
      gst_percentage: 18,
      stock_quantity: 0

    });

    this.errorMessage.set('');
    this.successMessage.set('');

    this.showForm.set(true);

  }

  editProduct(product: Product): void {

    if (!this.isAdmin() || this.saving()) {
      return;
    }

    this.editingId.set(product.product_id);

    this.productForm.patchValue({

      product_name: product.product_name,
      description: product.description ?? '',
      hsn_code: product.hsn_code ?? '',
      price: Number(product.price),
      gst_percentage: Number(product.gst_percentage),
      stock_quantity: product.stock_quantity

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

    this.productForm.reset();

  }

  saveProduct(): void {

    if (
      !this.isAdmin() ||
      this.saving() ||
      this.loading()
    ) {
      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('');

    if (this.productForm.invalid) {

      this.productForm.markAllAsTouched();
      return;

    }

    const form = this.productForm.getRawValue();

    const request: ProductRequest = {

      product_name: form.product_name.trim(),
      description: form.description.trim() || null,
      hsn_code: form.hsn_code.trim() || null,
      price: Number(form.price),
      gst_percentage: Number(form.gst_percentage),
      stock_quantity: Number(form.stock_quantity)

    };

    if (request.product_name.length < 2) {

      this.errorMessage.set(
        'Please enter a valid product name.'
      );

      return;

    }

    this.saving.set(true);

    const id = this.editingId();

    const operation = id !== null

      ? this.productService.update(id, request)

      : this.productService.create(request);

    operation.pipe(

      finalize(() => this.saving.set(false))

    ).subscribe({

      next: () => {

        this.successMessage.set(

          id !== null

            ? 'Product updated successfully.'

            : 'Product added successfully.'

        );

        this.showForm.set(false);
        this.editingId.set(null);

        this.productForm.reset();
        this.currentPage.set(1);

        this.loadProducts();

      },

      error: error => {

        this.errorMessage.set(
          this.getErrorMessage(
            error,
            'Unable to save product.'
          )
        );

      }

    });

  }

  deleteProduct(product: Product): void {

    if (
      !this.isAdmin() ||
      this.saving() ||
      this.loading()
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Delete product "${product.product_name}"?`
    );

    if (!confirmed) {
      return;
    }

    this.saving.set(true);

    this.errorMessage.set('');
    this.successMessage.set('');

    this.productService
      .delete(product.product_id)
      .pipe(
        finalize(() => this.saving.set(false))
      )
      .subscribe({

        next: () => {

          this.successMessage.set(
            'Product deleted successfully.'
          );

          if (
            this.products().length === 1 &&
            this.currentPage() > 1
          ) {

            this.currentPage.update(page => page - 1);

          }

          this.loadProducts();

        },

        error: error => {

          this.errorMessage.set(
            this.getErrorMessage(
              error,
              'Unable to delete product.'
            )
          );

        }

      });

  }

  getStockStatus(quantity: number): string {

    if (quantity === 0) {
      return 'Out of Stock';
    }

    if (quantity <= 10) {
      return 'Low Stock';
    }

    return 'In Stock';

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
