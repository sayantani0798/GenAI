import {
  Component,
  ElementRef,
  input,
  viewChild,
  afterRenderEffect,
  DestroyRef,
  inject
} from '@angular/core';

import Chart from 'chart.js/auto';

import {
  MonthlySales
} from '../../../core/models/dashboard.model';

@Component({
  selector: 'app-monthly-sales-chart',
  standalone: true,
  templateUrl: './monthly-sales-chart.html',
  styleUrl: './monthly-sales-chart.scss'
})
export class MonthlySalesChart {

  sales = input<MonthlySales[]>([]);

  private canvas =
    viewChild<ElementRef<HTMLCanvasElement>>('salesCanvas');

  private chart?: Chart<'bar'>;

  private destroyRef = inject(DestroyRef);

  constructor() {

    afterRenderEffect(() => {

      const canvas = this.canvas();
      const records = this.sales();

      if (!canvas) {
        return;
      }

      this.chart?.destroy();

      this.chart = new Chart(canvas.nativeElement, {

        type: 'bar',

        data: {

          labels: records.map(
            item => item.month_name
          ),

          datasets: [
            {
              label: 'Monthly Sales',

              data: records.map(
                item => Number(item.total_sales)
              ),

              backgroundColor: '#2563eb',

              borderRadius: 6,

              maxBarThickness: 40
            }
          ]

        },

        options: {

          responsive: true,

          maintainAspectRatio: false,

          plugins: {

            legend: {
              display: false
            },

            tooltip: {
              callbacks: {
                label: context =>
                  'Sales: ₹' +
                  Number(context.raw).toLocaleString('en-IN')
              }
            }

          },

          scales: {

            y: {
              beginAtZero: true,

              ticks: {
                callback: value =>
                  '₹' + Number(value).toLocaleString('en-IN')
              }
            },

            x: {
              grid: {
                display: false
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