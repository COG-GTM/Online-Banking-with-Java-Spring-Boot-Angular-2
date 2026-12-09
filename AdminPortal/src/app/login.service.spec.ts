import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { LoginService } from './login.service';

describe('LoginService', () => {
  let service: LoginService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(LoginService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('posts form-encoded credentials with cookies', () => {
    service.sendCredential('admin', 'secret').subscribe();
    const req = http.expectOne('http://localhost:8080/index');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBe('username=admin&password=secret');
    expect(req.request.headers.get('Content-Type')).toBe('application/x-www-form-urlencoded');
    expect(req.request.withCredentials).toBe(true);
    req.flush('');
  });

  it('logs out with cookies', () => {
    service.logout().subscribe();
    const req = http.expectOne('http://localhost:8080/logout');
    expect(req.request.withCredentials).toBe(true);
    req.flush('');
  });
});
