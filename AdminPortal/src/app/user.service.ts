import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Transaction, User } from './models';


@Injectable()
export class UserService {
  private http = inject(HttpClient);


  getUsers(): Observable<User[]> {
    const url = "http://localhost:8080/api/user/all";
    return this.http.get<User[]>(url, { withCredentials: true });
  }

   getPrimaryTransactionList(username: string): Observable<Transaction[]> {
     const url = "http://localhost:8080/api/user/primary/transaction?username="+username;
    return this.http.get<Transaction[]>(url, { withCredentials: true });
   }

   getSavingsTransactionList(username: string): Observable<Transaction[]> {
     const url = "http://localhost:8080/api/user/savings/transaction?username="+username;
    return this.http.get<Transaction[]>(url, { withCredentials: true });
   }

   enableUser (username: string): Observable<string> {
     const url = "http://localhost:8080/api/user/"+encodeURIComponent(username)+"/enable";
     return this.http.post(url, null, { withCredentials: true, responseType: 'text' });
   }

   disableUser (username: string): Observable<string> {
     const url = "http://localhost:8080/api/user/"+encodeURIComponent(username)+"/disable";
     return this.http.post(url, null, { withCredentials: true, responseType: 'text' });
   }

}
