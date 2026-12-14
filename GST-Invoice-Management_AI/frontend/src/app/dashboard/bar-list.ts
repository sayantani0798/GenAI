import { Component, computed, input } from '@angular/core';

export interface BarRow {
  label: string;
  detail: string;
  /** Sets the bar length. */
  value: number;
  /** The same value, formatted for reading. */
  valueText: string;
}

/** Labelled horizontal bars. Every value is printed, so no axis or tooltip is needed. */
@Component({
  selector: 'app-bar-list',
  template: `
    <ul>
      @for (row of rows(); track $index) {
        <li>
          <span class="label">{{ row.label }}</span>
          <span class="value">{{ row.valueText }}</span>
          <span class="track" aria-hidden="true">
            <span class="bar" [style.width.%]="(row.value / max()) * 100"></span>
          </span>
          <span class="detail muted">{{ row.detail }}</span>
        </li>
      }
    </ul>
  `,
  styles: `
    ul {
      display: grid;
      gap: 14px;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 4px 12px;
    }

    .label {
      overflow-wrap: anywhere;
    }

    .value {
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }

    .track,
    .detail {
      grid-column: 1 / -1;
    }

    .bar {
      display: block;
      height: 8px;
      border-radius: 0 4px 4px 0;
      background: var(--series);
    }

    .detail {
      font-size: 12px;
    }
  `,
})
export class BarList {
  readonly rows = input.required<BarRow[]>();

  protected readonly max = computed(() => Math.max(0, ...this.rows().map((r) => r.value)) || 1);
}
