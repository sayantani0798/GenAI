import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { environment } from '../../environments/environment';
import { authInterceptor } from '../core/auth.interceptor';
import { Dashboard } from './dashboard';
import { formatInr, formatInrCompact } from './inr';
import { axisTicks } from './monthly-chart';

describe('money and axis formatting', () => {
  it('uses Indian grouping and units', () => {
    expect(formatInr('1234567.5')).toBe('₹12,34,567.50');
    expect(formatInrCompact('950')).toBe('₹950');
    expect(formatInrCompact('45000')).toBe('₹45K');
    expect(formatInrCompact('1234567')).toBe('₹12.35 L');
    expect(formatInrCompact('25000000')).toBe('₹2.5 Cr');
  });

  it('picks round ticks that cover the maximum', () => {
    expect(axisTicks(0)).toEqual([0]);
    expect(axisTicks(100)).toEqual([0, 25, 50, 75, 100]);
    expect(axisTicks(90001).at(-1)).toBeGreaterThanOrEqual(90001);
  });
});

describe('Dashboard', () => {
  let http: HttpTestingController;
  const api = `${environment.apiUrl}/dashboard`;

  beforeEach(() => {
    sessionStorage.setItem('access_token', 'test-token');
    TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => sessionStorage.clear());

  it('sends the token and keeps other cards working when one fails', () => {
    const fixture = TestBed.createComponent(Dashboard);

    const products = http.expectOne(`${api}/top-products`);
    expect(products.request.headers.get('Authorization')).toBe('Bearer test-token');
    products.flush([
      { product_id: 1, product_name: 'Laptop', total_quantity: 1, total_sales: '118000.00' },
    ]);
    http.expectOne(`${api}/gst-summary`).flush(null, { status: 500, statusText: 'Error' });
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('₹1,18,000.00');
    expect(text).toContain('1 unit');
    expect(text).toContain('Could not load this data');
  });

  it('clears the token and returns to login on 401', () => {
    const navigate = spyOn(TestBed.inject(Router), 'navigate');
    TestBed.createComponent(Dashboard);

    http.expectOne(`${api}/summary`).flush(null, { status: 401, statusText: 'Unauthorized' });
    http.expectOne(`${api}/low-stock`).flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(sessionStorage.getItem('access_token')).toBeNull();
    expect(navigate).toHaveBeenCalledOnceWith(['/login'], { queryParams: { expired: 1 } });
  });

  it('ignores a slow response for a year that is no longer selected', () => {
    const fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();

    const first = http.expectOne((request) => request.url === `${api}/monthly-sales`);
    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
    select.selectedIndex = 1;
    select.dispatchEvent(new Event('change'));

    expect(first.cancelled).toBeTrue();
    const second = http.expectOne((request) => request.url === `${api}/monthly-sales`);
    expect(second.request.params.get('year')).toBe(String(new Date().getUTCFullYear() - 1));
  });
});
