import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { AppointmentService } from './appointment.service';

describe('AppointmentService', () => {
  let service: AppointmentService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(AppointmentService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads and confirms appointments', () => {
    service.getAppointmentList().subscribe();
    service.confirmAppointment(7).subscribe();
    http.expectOne('http://localhost:8080/api/appointment/all').flush([]);
    http.expectOne('http://localhost:8080/api/appointment/7/confirm').flush('');
  });
});
