import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(UserService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads all users with credentials', () => {
    service.getUsers().subscribe();
    const req = http.expectOne('http://localhost:8080/api/user/all');
    expect(req.request.withCredentials).toBe(true);
    req.flush([]);
  });

  it('loads primary and savings transactions for a username', () => {
    service.getPrimaryTransactionList('alice').subscribe();
    service.getSavingsTransactionList('alice').subscribe();
    http.expectOne('http://localhost:8080/api/user/primary/transaction?username=alice').flush([]);
    http.expectOne('http://localhost:8080/api/user/savings/transaction?username=alice').flush([]);
  });

  it('enables and disables a user', () => {
    service.enableUser('alice').subscribe();
    service.disableUser('alice').subscribe();
    http.expectOne('http://localhost:8080/api/user/alice/enable').flush('');
    http.expectOne('http://localhost:8080/api/user/alice/disable').flush('');
  });
});
