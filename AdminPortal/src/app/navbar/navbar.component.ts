import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { LOGGED_IN_KEY } from '../logged-in';
import { LoginService } from '../login.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
})
export class NavbarComponent {
  private readonly loginService = inject(LoginService);
  private readonly router = inject(Router);

  // Legacy rule kept: the menu hides only after an explicit logout (flag set to ''), not on a first visit.
  readonly display = localStorage.getItem(LOGGED_IN_KEY) === '' ? 'none' : '';

  logout() {
    this.loginService.logout().subscribe({
      next: () => localStorage.setItem(LOGGED_IN_KEY, ''),
      error: (err) => console.log(err),
    });
    location.reload();
    this.router.navigate(['/login']);
  }
}
