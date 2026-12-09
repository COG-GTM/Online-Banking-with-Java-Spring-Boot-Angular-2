import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { environment } from '../environments/environment';
import { Transaction, User } from './models';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/api/user`;

  getUsers() {
    return this.http.get<User[]>(`${this.api}/all`, { withCredentials: true });
  }

  getPrimaryTransactionList(username: string) {
    return this.http.get<Transaction[]>(`${this.api}/primary/transaction`, { params: { username }, withCredentials: true });
  }

  getSavingsTransactionList(username: string) {
    return this.http.get<Transaction[]>(`${this.api}/savings/transaction`, { params: { username }, withCredentials: true });
  }

  enableUser(username: string) {
    return this.http.get(`${this.api}/${username}/enable`, { withCredentials: true, responseType: 'text' });
  }

  disableUser(username: string) {
    return this.http.get(`${this.api}/${username}/disable`, { withCredentials: true, responseType: 'text' });
  }
}
