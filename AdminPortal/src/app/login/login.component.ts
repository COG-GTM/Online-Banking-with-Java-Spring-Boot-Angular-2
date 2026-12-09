import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { LOGGED_IN_KEY } from '../logged-in';
import { LoginService } from '../login.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly loginService = inject(LoginService);

  readonly loggedIn = signal(!!localStorage.getItem(LOGGED_IN_KEY));
  readonly username = signal('');
  readonly password = signal('');

  onSubmit() {
    this.loginService.sendCredential(this.username(), this.password()).subscribe({
      next: () => {
        this.loggedIn.set(true);
        localStorage.setItem(LOGGED_IN_KEY, 'true');
        location.reload();
      },
      error: (err) => console.log(err),
    });
  }
}
