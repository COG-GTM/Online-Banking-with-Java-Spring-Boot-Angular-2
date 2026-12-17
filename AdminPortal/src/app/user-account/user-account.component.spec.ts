import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { UserAccountComponent } from './user-account.component';
import { LoginService } from '../login.service';
import { UserService } from '../user.service';
import { AppointmentService } from '../appointment.service';

describe('UserAccountComponent', () => {
  let fixture: ComponentFixture<UserAccountComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserAccountComponent],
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
    fixture = TestBed.createComponent(UserAccountComponent);
  });

  it('renders users returned by the API', () => {
    fixture.detectChanges();
    httpMock.expectOne('http://localhost:8080/api/user/all').flush([
      { username: 'jdoe', firstName: 'Jane', lastName: 'Doe', email: 'jane@example.com', phone: '555', enabled: true,
        primaryAccount: { accountBalance: 1000 }, savingsAccount: { accountBalance: 500 } }
    ]);
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('jdoe');
    expect(text).toContain('1000');
    expect(text).toContain('Disable');
  });
});
