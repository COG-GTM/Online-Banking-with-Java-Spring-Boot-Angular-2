import { Component, inject, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, of, switchMap } from 'rxjs';

import { Transaction } from '../models';
import { UserService } from '../user.service';

@Component({
  selector: 'app-savings-transaction',
  imports: [DatePipe],
  templateUrl: './savings-transaction.component.html',
})
export class SavingsTransactionComponent {
  private readonly userService = inject(UserService);

  readonly username = input.required<string>();

  readonly savingsTransactionList = toSignal(
    toObservable(this.username).pipe(
      switchMap((username) =>
        this.userService.getSavingsTransactionList(username).pipe(
          catchError((error) => {
            console.log(error);
            return of([] as Transaction[]);
          }),
        ),
      ),
    ),
    { initialValue: [] },
  );
}
