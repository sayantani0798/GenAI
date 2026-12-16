import { Component, inject } from '@angular/core';

import {
  Router,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss'
})
export class Sidebar {

  private authService = inject(AuthService);
  private router = inject(Router);

  menuItems = [
    {
      label: 'Dashboard',
      route: '/dashboard',
      icon: '▦'
    },
    {
      label: 'Customers',
      route: '/customers',
      icon: '♙'
    },
    {
      label: 'Products',
      route: '/products',
      icon: '▣'
    },
    {
      label: 'Inventory',
      route: '/inventory',
      icon: '▧'
    },
    {
      label: 'Invoices',
      route: '/invoices',
      icon: '▤'
    },
    {
      label: 'GST Calculator',
      route: '/gst-calculator',
      icon: '₹'
    },
    {
      label: 'Reports',
      route: '/reports',
      icon: '▥'
    },
    {
      label: 'AI Assistant',
      route: '/ai-assistant',
      icon: '✦'
    },
    {
      label: 'Products',
      route: '/products',
      icon: '▣'
    }
  ];

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

}