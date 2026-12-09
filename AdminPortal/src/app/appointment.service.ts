import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { environment } from '../environments/environment';
import { Appointment } from './models';

@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/api/appointment`;

  getAppointmentList() {
    return this.http.get<Appointment[]>(`${this.api}/all`, { withCredentials: true });
  }

  confirmAppointment(id: number) {
    return this.http.get(`${this.api}/${id}/confirm`, { withCredentials: true, responseType: 'text' });
  }
}
