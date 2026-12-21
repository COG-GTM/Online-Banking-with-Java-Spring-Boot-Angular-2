import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpXsrfTokenExtractor } from '@angular/common/http';
import { Observable } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable()
export class LoginService {
  private http = inject(HttpClient);
  private xsrfTokenExtractor = inject(HttpXsrfTokenExtractor);


  // UserFront sets the XSRF-TOKEN cookie on the first request; it must be echoed back as X-XSRF-TOKEN on the login POST.
  sendCredential(username: string, password: string): Observable<string> {
    const url = 'http://localhost:8080/index';
    const params = 'username='+username+'&password='+password;
    return this.http.get(url, { withCredentials: true, responseType: 'text' }).pipe(
      switchMap(() => {
        const headers = new HttpHeaders({
          'Content-Type': 'application/x-www-form-urlencoded',
          'X-XSRF-TOKEN': this.xsrfTokenExtractor.getToken() ?? ''
        });
        return this.http.post(url, params, {headers: headers, withCredentials : true, responseType: 'text'});
      })
    );
  }

  logout(): Observable<string> {
     const url = 'http://localhost:8080/logout';
     return this.http.get(url, { withCredentials: true, responseType: 'text' });
   }

}
