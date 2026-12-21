import { TestBed } from '@angular/core/testing';
import { HttpXsrfTokenExtractor, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { LoginService } from './login.service';

describe('Service: Login', () => {
  let service: LoginService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        LoginService,
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: HttpXsrfTokenExtractor, useValue: { getToken: () => 'csrf-token' } }
      ]
    });
    service = TestBed.inject(LoginService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('fetches the CSRF cookie, then posts form-encoded credentials with the token', () => {
    service.sendCredential('admin', 'secret').subscribe();

    const tokenReq = httpMock.expectOne(r => r.method === 'GET' && r.url === 'http://localhost:8080/index');
    expect(tokenReq.request.withCredentials).toBeTrue();
    tokenReq.flush('<html></html>');

    const req = httpMock.expectOne(r => r.method === 'POST' && r.url === 'http://localhost:8080/index');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBe('username=admin&password=secret');
    expect(req.request.headers.get('Content-Type')).toBe('application/x-www-form-urlencoded');
    expect(req.request.headers.get('X-XSRF-TOKEN')).toBe('csrf-token');
    expect(req.request.withCredentials).toBeTrue();
    expect(req.request.responseType).toBe('text');
    req.flush('<html></html>');
  });

  it('logs out', () => {
    service.logout().subscribe();

    const req = httpMock.expectOne('http://localhost:8080/logout');
    expect(req.request.method).toBe('GET');
    req.flush('');
  });
});
