import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { UserService } from './user.service';
import { Transaction, User } from './models';

describe('Service: User', () => {
  let service: UserService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UserService, provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('fetches all users', () => {
    const users = [{ username: 'jdoe' }] as User[];
    let result: User[] | undefined;
    service.getUsers().subscribe(res => result = res);

    httpMock.expectOne('http://localhost:8080/api/user/all').flush(users);
    expect(result).toEqual(users);
  });

  it('fetches primary and savings transactions for a user', () => {
    const transactions = [{ id: 1, amount: 10 }] as Transaction[];
    let primary: Transaction[] | undefined;
    let savings: Transaction[] | undefined;
    service.getPrimaryTransactionList('jdoe').subscribe(res => primary = res);
    service.getSavingsTransactionList('jdoe').subscribe(res => savings = res);

    httpMock.expectOne('http://localhost:8080/api/user/primary/transaction?username=jdoe').flush(transactions);
    httpMock.expectOne('http://localhost:8080/api/user/savings/transaction?username=jdoe').flush(transactions);
    expect(primary).toEqual(transactions);
    expect(savings).toEqual(transactions);
  });

  it('enables and disables a user', () => {
    let enabled: string | undefined;
    let disabled: string | undefined;
    service.enableUser('jdoe').subscribe(res => enabled = res);
    service.disableUser('jdoe').subscribe(res => disabled = res);

    const enableReq = httpMock.expectOne('http://localhost:8080/api/user/jdoe/enable');
    const disableReq = httpMock.expectOne('http://localhost:8080/api/user/jdoe/disable');
    expect(enableReq.request.method).toBe('POST');
    expect(disableReq.request.method).toBe('POST');
    expect(enableReq.request.withCredentials).toBe(true);
    expect(disableReq.request.responseType).toBe('text');
    enableReq.flush('ok');
    disableReq.flush('ok');
    expect(enabled).toBe('ok');
    expect(disabled).toBe('ok');
  });
});
