import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class LoginService {
  private readonly http = inject(HttpClient);

  sendCredential(username: string, password: string) {
    const params = 'username=' + username + '&password=' + password;
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    return this.http.post(`${environment.apiUrl}/index`, params, { headers, withCredentials: true, responseType: 'text' });
  }

  logout() {
    return this.http.get(`${environment.apiUrl}/logout`, { withCredentials: true, responseType: 'text' });
  }
}
