import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { NavbarComponent } from './navbar.component';
import { LoginService } from '../login.service';
import { UserService } from '../user.service';
import { AppointmentService } from '../appointment.service';

describe('NavbarComponent', () => {
  let fixture: ComponentFixture<NavbarComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NavbarComponent],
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
    fixture = TestBed.createComponent(NavbarComponent);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.removeItem('PortalAdminHasLoggedIn');
  });

  it('hides the admin links when logged out', () => {
    localStorage.setItem('PortalAdminHasLoggedIn', '');
    fixture = TestBed.createComponent(NavbarComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.getDisplay()).toBe('none');
    expect(fixture.nativeElement.textContent).toContain('Admin Portal');
  });
});
