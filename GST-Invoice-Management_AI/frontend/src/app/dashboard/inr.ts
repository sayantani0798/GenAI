import { Pipe, PipeTransform } from '@angular/core';

const full = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const short = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

const UNITS = [
  { size: 1e7, suffix: ' Cr' },
  { size: 1e5, suffix: ' L' },
  { size: 1e3, suffix: 'K' },
];

/** 1234567 -> ₹12,34,567.00 */
export function formatInr(value: string | number): string {
  return full.format(Number(value));
}

/** 1234567 -> ₹12.35 L */
export function formatInrCompact(value: string | number): string {
  const amount = Number(value);
  const unit = UNITS.find(({ size }) => amount >= size);

  return unit
    ? `₹${short.format(amount / unit.size)}${unit.suffix}`
    : `₹${short.format(amount)}`;
}

@Pipe({ name: 'inr' })
export class InrPipe implements PipeTransform {
  transform(value: string | number, style: 'full' | 'compact' = 'full'): string {
    return style === 'compact' ? formatInrCompact(value) : formatInr(value);
  }
}
