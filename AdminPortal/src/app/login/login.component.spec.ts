import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { LOGGED_IN_KEY } from '../logged-in';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  });

  afterEach(() => localStorage.removeItem(LOGGED_IN_KEY));

  it('shows the login form when signed out', async () => {
    const fixture = TestBed.createComponent(LoginComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('form')).not.toBeNull();
    expect(el.textContent).not.toContain('Welcome to Admin Portal!');
  });

  it('shows the welcome message when signed in', async () => {
    localStorage.setItem(LOGGED_IN_KEY, 'true');
    const fixture = TestBed.createComponent(LoginComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('form')).toBeNull();
    expect(el.textContent).toContain('Welcome to Admin Portal!');
  });
});
