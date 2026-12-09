import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { User } from '../models';
import { UserAccountComponent } from './user-account.component';

const user = (username: string, enabled: boolean): User => ({
  userId: 1,
  username,
  firstName: 'First',
  lastName: 'Last',
  email: `${username}@example.test`,
  phone: '000',
  enabled,
  primaryAccount: { accountNumber: 1, accountBalance: 10 },
  savingsAccount: { accountNumber: 2, accountBalance: 20 },
});

describe('UserAccountComponent', () => {
  it('renders one row per user with Enable or Disable', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
    const fixture = TestBed.createComponent(UserAccountComponent);
    TestBed.inject(HttpTestingController)
      .expectOne('http://localhost:8080/api/user/all')
      .flush([user('on', true), user('off', false)]);
    await fixture.whenStable();

    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr');
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('Disable');
    expect(rows[1].textContent).toContain('Enable');
  });

  it('renders an empty table when the request fails', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
    const fixture = TestBed.createComponent(UserAccountComponent);
    TestBed.inject(HttpTestingController)
      .expectOne('http://localhost:8080/api/user/all')
      .flush('', { status: 403, statusText: 'Forbidden' });
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr').length).toBe(0);
  });
});
