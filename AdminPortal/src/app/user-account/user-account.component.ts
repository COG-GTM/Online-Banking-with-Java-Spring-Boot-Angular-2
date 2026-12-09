import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { catchError, of } from 'rxjs';

import { User } from '../models';
import { UserService } from '../user.service';

@Component({
  selector: 'app-user-account',
  templateUrl: './user-account.component.html',
})
export class UserAccountComponent {
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);

  readonly userList = toSignal(
    this.userService.getUsers().pipe(
      catchError((error) => {
        console.log(error);
        return of([] as User[]);
      }),
    ),
    { initialValue: [] },
  );

  onSelectPrimary(username: string) {
    this.router.navigate(['/primaryTransaction', username]);
  }

  onSelectSavings(username: string) {
    this.router.navigate(['/savingsTransaction', username]);
  }

  enableUser(username: string) {
    this.userService.enableUser(username).subscribe();
    location.reload();
  }

  disableUser(username: string) {
    this.userService.disableUser(username).subscribe();
    location.reload();
  }
}
