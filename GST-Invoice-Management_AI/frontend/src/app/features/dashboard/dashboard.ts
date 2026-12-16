import {
  Component,
  inject,
  OnInit,
  signal
} from '@angular/core';

import { Router } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';

import { UserResponse } from '../../core/models/auth.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {

  private authService = inject(AuthService);
  private router = inject(Router);

  user = signal<UserResponse | null>(null);
  errorMessage = signal('');

  ngOnInit(): void {

    this.authService.getProfile().subscribe({

      next: (response) => {
        this.user.set(response);
      },

      error: () => {
        this.errorMessage.set('Unable to load user profile.');
      }

    });
  }

  logout(): void {

    this.authService.logout();

    this.router.navigate(['/login']);
  }
}