import {
  Component,
  computed,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { EMPTY, expand, finalize, reduce } from 'rxjs';

import {
  ProductService
} from '../../core/services/product.service';

import {
  Product
} from '../../core/models/product.model';

type StockFilter =
  'all' | 'in-stock' | 'low-stock' | 'out-of-stock';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './inventory.html',
  styleUrl: './inventory.scss'
})
export class Inventory implements OnInit {

  private productService = inject(ProductService);

  products = signal<Product[]>([]);

  loading = signal(false);
  errorMessage = signal('');

  stockFilter = signal<StockFilter>('all');
  searchKeyword = signal('');

  lowStockThreshold = 10;

  totalProducts = computed(() =>
    this.products().length
  );

  totalStock = computed(() =>
    this.products().reduce(
      (total, product) =>
        total + product.stock_quantity,
      0
    )
  );

  lowStockCount = computed(() =>
    this.products().filter(product =>
      product.stock_quantity > 0 &&
      product.stock_quantity <= this.lowStockThreshold
    ).length
  );

  outOfStockCount = computed(() =>
    this.products().filter(product =>
      product.stock_quantity === 0
    ).length
  );

  inventoryValue = computed(() =>
    this.products().reduce(
      (total, product) =>
        total +
        Number(product.price) * product.stock_quantity,
      0
    )
  );

  filteredProducts = computed(() => {

    const keyword =
      this.searchKeyword().trim().toLowerCase();

    const filter = this.stockFilter();

    return this.products().filter(product => {

      const matchesSearch =
        product.product_name.toLowerCase().includes(keyword) ||
        (product.hsn_code ?? '').includes(keyword);

      const quantity = product.stock_quantity;

      let matchesStock = true;

      if (filter === 'in-stock') {
        matchesStock =
          quantity > this.lowStockThreshold;
      }

      if (filter === 'low-stock') {
        matchesStock =
          quantity > 0 &&
          quantity <= this.lowStockThreshold;
      }

      if (filter === 'out-of-stock') {
        matchesStock = quantity === 0;
      }

      return matchesSearch && matchesStock;

    });

  });

  ngOnInit(): void {
    this.loadInventory();
  }

  loadInventory(): void {

    if (this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    const pageSize = 100;
    let skip = 0;

    this.productService.getAll(skip, pageSize)
      .pipe(

        expand(page => {

          if (page.length < pageSize) {
            return EMPTY;
          }

          skip += pageSize;

          return this.productService.getAll(
            skip,
            pageSize
          );

        }),

        reduce(
          (all: Product[], page: Product[]) =>
            [...all, ...page],
          [] as Product[]
        ),

        finalize(() => this.loading.set(false))

      )
      .subscribe({

        next: response => {
          this.products.set(response);
        },

        error: error => {

          this.products.set([]);

          const detail = error.error?.detail;

          this.errorMessage.set(
            typeof detail === 'string'
              ? detail
              : 'Unable to load inventory.'
          );

        }

      });

  }

  setFilter(filter: StockFilter): void {
    this.stockFilter.set(filter);
  }

  getStockStatus(quantity: number): string {

    if (quantity === 0) {
      return 'Out of Stock';
    }

    if (quantity <= this.lowStockThreshold) {
      return 'Low Stock';
    }

    return 'In Stock';

  }

}