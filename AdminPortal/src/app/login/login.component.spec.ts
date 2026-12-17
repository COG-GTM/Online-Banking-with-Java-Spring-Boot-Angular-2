import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { LoginComponent } from './login.component';
import { LoginService } from '../login.service';
import { UserService } from '../user.service';
import { AppointmentService } from '../appointment.service';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LoginComponent],
      imports: [FormsModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        LoginService,
        UserService,
        AppointmentService
      ]
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(LoginComponent);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.removeItem('PortalAdminHasLoggedIn');
  });

  it('shows the login form when not logged in', () => {
    fixture.detectChanges();
    const form: HTMLFormElement = fixture.nativeElement.querySelector('form');
    expect(form.hidden).toBeFalse();
    expect(fixture.nativeElement.textContent).toContain('Please login');
  });
});
