import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Transaction, User } from './models';


@Injectable()
export class UserService {

  constructor (private http: HttpClient){}

  getUsers() {
    let url = "http://localhost:8080/api/user/all";
    return this.http.get<User[]>(url, { withCredentials: true });
  }

   getPrimaryTransactionList(username: string) {
     let url = "http://localhost:8080/api/user/primary/transaction?username="+username;
    return this.http.get<Transaction[]>(url, { withCredentials: true });
   }

   getSavingsTransactionList(username: string) {
     let url = "http://localhost:8080/api/user/savings/transaction?username="+username;
    return this.http.get<Transaction[]>(url, { withCredentials: true });
   }

   enableUser (username: string) {
     let url = "http://localhost:8080/api/user/"+username+"/enable";
     return this.http.get(url, { withCredentials: true, responseType: 'text' });
   }

   disableUser (username: string) {
     let url = "http://localhost:8080/api/user/"+username+"/disable";
     return this.http.get(url, { withCredentials: true, responseType: 'text' });
   }

}
