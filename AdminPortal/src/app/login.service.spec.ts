import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { LoginService } from './login.service';

describe('Service: Login', () => {
  let service: LoginService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LoginService, provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(LoginService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('posts form-encoded credentials with cookies', () => {
    service.sendCredential('admin', 'secret').subscribe();

    const req = httpMock.expectOne('http://localhost:8080/index');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBe('username=admin&password=secret');
    expect(req.request.headers.get('Content-Type')).toBe('application/x-www-form-urlencoded');
    expect(req.request.withCredentials).toBeTrue();
    expect(req.request.responseType).toBe('text');
    req.flush('<html></html>');
  });

  it('logs out', () => {
    service.logout().subscribe();

    const req = httpMock.expectOne('http://localhost:8080/logout');
    expect(req.request.method).toBe('POST');
    req.flush('');
  });
});
