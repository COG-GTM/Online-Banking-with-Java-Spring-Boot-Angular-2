import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { AppointmentComponent } from './appointment.component';
import { LoginService } from '../login.service';
import { UserService } from '../user.service';
import { AppointmentService } from '../appointment.service';

describe('AppointmentComponent', () => {
  let fixture: ComponentFixture<AppointmentComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AppointmentComponent],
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
    fixture = TestBed.createComponent(AppointmentComponent);
  });

  it('renders the appointments returned by the API', () => {
    fixture.detectChanges();
    httpMock.expectOne('http://localhost:8080/api/appointment/all').flush([
      { id: 3, date: '2017-06-01T10:00:00', location: 'HQ', description: 'Loan review', confirmed: false, user: { username: 'jdoe' } }
    ]);
    fixture.detectChanges();
    const cells = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('tbody td')).map(td => td.textContent?.trim());
    expect(cells).toContain('jdoe');
    expect(cells).toContain('Loan review');
    expect(cells).toContain('Confirm');
  });
});
