import {
  Component,
  inject,
  OnInit,
  output,
  signal
} from '@angular/core';

import {
  AuthService
} from '../../core/services/auth.service';

import {
  UserResponse
} from '../../core/models/auth.model';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss'
})
export class Navbar implements OnInit {

  private authService = inject(AuthService);

  menuToggle = output<void>();

  user = signal<UserResponse | null>(null);

  ngOnInit(): void {

    this.authService.getProfile().subscribe({

      next: response => {
        this.user.set(response);
      },

      error: () => {
        this.user.set(null);
      }

    });

  }

  toggleMenu(): void {
    this.menuToggle.emit();
  }

}