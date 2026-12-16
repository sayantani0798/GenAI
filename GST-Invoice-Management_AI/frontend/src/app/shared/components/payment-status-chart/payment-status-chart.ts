import {
  Component,
  ElementRef,
  input,
  viewChild,
  afterRenderEffect,
  DestroyRef,
  inject,
  computed
} from '@angular/core';

import Chart from 'chart.js/auto';

import {
  PaymentStatus
} from '../../../core/models/dashboard.model';

@Component({
  selector: 'app-payment-status-chart',
  standalone: true,
  templateUrl: './payment-status-chart.html',
  styleUrl: './payment-status-chart.scss'
})
export class PaymentStatusChart {

  payments = input<PaymentStatus[]>([]);

  totalInvoices = computed(() =>
    this.payments().reduce(
      (total, item) => total + item.total_invoices,
      0
    )
  );

  private canvas =
    viewChild<ElementRef<HTMLCanvasElement>>('paymentCanvas');

  private chart?: Chart<'doughnut'>;

  private destroyRef = inject(DestroyRef);

  constructor() {

    afterRenderEffect(() => {

      const canvas = this.canvas();
      const records = this.payments();

      if (!canvas) {
        return;
      }

      this.chart?.destroy();

      const colors: Record<string, string> = {
        'Paid': '#16a34a',
        'Pending': '#f59e0b',
        'Partially Paid': '#2563eb'
      };

      this.chart = new Chart(canvas.nativeElement, {

        type: 'doughnut',

        data: {

          labels: records.map(
            item => item.payment_status
          ),

          datasets: [
            {
              data: records.map(
                item => item.total_invoices
              ),

              backgroundColor: records.map(
                item => colors[item.payment_status]
                  ?? '#94a3b8'
              ),

              borderWidth: 2,

              borderColor: '#ffffff',

              hoverOffset: 8
            }
          ]

        },

        options: {

          responsive: true,

          maintainAspectRatio: false,

          cutout: '70%',

          plugins: {

            legend: {
              position: 'bottom'
            },

            tooltip: {
              callbacks: {
                label: context =>
                  `${context.label}: ${context.raw} invoices`
              }
            }

          }

        }

      });

    });

    this.destroyRef.onDestroy(() => {
      this.chart?.destroy();
    });

  }

}