import {
  Component,
  inject,
  signal,
  DestroyRef
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { finalize } from 'rxjs';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import {
  GstService
} from '../../core/services/gst.service';

import {
  GstCalculationRequest,
  GstCalculationResponse
} from '../../core/models/gst.model';

@Component({
  selector: 'app-gst-calculator',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './gst-calculator.html',
  styleUrl: './gst-calculator.scss'
})
export class GstCalculator {

  private fb = inject(FormBuilder);
  private gstService = inject(GstService);
  private destroyRef = inject(DestroyRef);

  loading = signal(false);
  errorMessage = signal('');

  result = signal<GstCalculationResponse | null>(null);

  gstRates = [0, 3, 5, 12, 18, 28, 40];

  states = [
    { code: '01', name: 'Jammu and Kashmir' },
    { code: '02', name: 'Himachal Pradesh' },
    { code: '03', name: 'Punjab' },
    { code: '04', name: 'Chandigarh' },
    { code: '05', name: 'Uttarakhand' },
    { code: '06', name: 'Haryana' },
    { code: '07', name: 'Delhi' },
    { code: '08', name: 'Rajasthan' },
    { code: '09', name: 'Uttar Pradesh' },
    { code: '10', name: 'Bihar' },
    { code: '11', name: 'Sikkim' },
    { code: '12', name: 'Arunachal Pradesh' },
    { code: '13', name: 'Nagaland' },
    { code: '14', name: 'Manipur' },
    { code: '15', name: 'Mizoram' },
    { code: '16', name: 'Tripura' },
    { code: '17', name: 'Meghalaya' },
    { code: '18', name: 'Assam' },
    { code: '19', name: 'West Bengal' },
    { code: '20', name: 'Jharkhand' },
    { code: '21', name: 'Odisha' },
    { code: '22', name: 'Chhattisgarh' },
    { code: '23', name: 'Madhya Pradesh' },
    { code: '24', name: 'Gujarat' },
    {
      code: '26',
      name: 'Dadra and Nagar Haveli and Daman and Diu'
    },
    { code: '27', name: 'Maharashtra' },
    { code: '29', name: 'Karnataka' },
    { code: '30', name: 'Goa' },
    { code: '31', name: 'Lakshadweep' },
    { code: '32', name: 'Kerala' },
    { code: '33', name: 'Tamil Nadu' },
    { code: '34', name: 'Puducherry' },
    { code: '35', name: 'Andaman and Nicobar Islands' },
    { code: '36', name: 'Telangana' },
    { code: '37', name: 'Andhra Pradesh' },
    { code: '38', name: 'Ladakh' }
  ];

  gstForm = this.fb.nonNullable.group({

    unit_price: [
      1000,
      [
        Validators.required,
        Validators.min(0),
        Validators.pattern(/^\d+(\.\d{1,2})?$/)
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

    place_of_supply_state_code: [
      '19',
      [
        Validators.required,
        Validators.pattern(/^\d{2}$/)
      ]
    ]

  });

  constructor() {

    this.gstForm.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {

        this.result.set(null);
        this.errorMessage.set('');

      });

  }

  selectGstRate(rate: number): void {

    if (!this.loading()) {

      this.gstForm.controls
        .gst_percentage.setValue(rate);

    }

  }

  calculate(): void {

    if (this.loading()) {
      return;
    }

    this.errorMessage.set('');
    this.result.set(null);

    if (this.gstForm.invalid) {

      this.gstForm.markAllAsTouched();

      this.errorMessage.set(
        'Please enter valid GST calculation details.'
      );

      return;

    }

    const request: GstCalculationRequest =
      this.gstForm.getRawValue();

    this.loading.set(true);

    this.gstForm.disable({
      emitEvent: false
    });

    this.gstService.calculate(request)
      .pipe(

        takeUntilDestroyed(this.destroyRef),

        finalize(() => {

          this.loading.set(false);

          this.gstForm.enable({
            emitEvent: false
          });

        })

      )
      .subscribe({

        next: response => {

          this.result.set(response);

        },

        error: error => {

          const detail = error.error?.detail;

          if (typeof detail === 'string') {

            this.errorMessage.set(detail);

          } else if (Array.isArray(detail)) {

            this.errorMessage.set(
              detail.map(item => item.msg).join(', ')
            );

          } else {

            this.errorMessage.set(
              'Unable to calculate GST. Please try again.'
            );

          }

        }

      });

  }

  reset(): void {

    if (this.loading()) {
      return;
    }

    this.gstForm.reset({

      unit_price: 1000,
      quantity: 1,
      gst_percentage: 18,
      place_of_supply_state_code: '19'

    });

    this.result.set(null);
    this.errorMessage.set('');

  }

  getStateName(code: string): string {

    return this.states.find(
      state => state.code === code
    )?.name ?? code;

  }

}