import { Routes } from '@angular/router';

// Authentication
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { Inventory } from './features/inventory/inventory';

// Layout
import { MainLayout } from './layouts/main-layout/main-layout';

// Features
import { Dashboard } from './features/dashboard/dashboard';
import { Customers } from './features/customers/customers';
import { Products } from './features/products/products';
import { Invoices } from './features/invoices/invoices';
import { GstCalculator } from './features/gst-calculator/gst-calculator';
import { Reports } from './features/reports/reports';
import { AiAssistant } from './features/ai-assistant/ai-assistant';

import { CreateInvoice } from './features/invoices/create-invoice/create-invoice';

import { InvoiceDetails } from './features/invoices/invoice-details/invoice-details';

// Authentication Guard
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [

  {
    path: 'login',
    component: Login
  },

  {
    path: 'register',
    component: Register
  },

  {
    path: '',
    component: MainLayout,

    canActivate: [authGuard],
    canActivateChild: [authGuard],

    children: [

      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },

      {
        path: 'dashboard',
        component: Dashboard
      },

      {
        path: 'customers',
        component: Customers
      },

      {
        path: 'products',
        component: Products
      },

      {
        path: 'inventory',
        component: Inventory
      },

      {
        path: 'invoices',
        component: Invoices
      },
      {
        path: 'invoices/create',
        component: CreateInvoice
      },
      {
        path: 'invoices/:id',
        component: InvoiceDetails
      },

      {
        path: 'gst-calculator',
        component: GstCalculator
      },

      {
        path: 'reports',
        component: Reports
      },

      {
        path: 'ai-assistant',
        component: AiAssistant
      }

    ]

  },

  {
    path: '**',
    redirectTo: 'dashboard'
  }

];