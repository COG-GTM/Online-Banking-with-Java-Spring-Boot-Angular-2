import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Appointment } from './models';


@Injectable()
export class AppointmentService {
  private http = inject(HttpClient);


  getAppointmentList(): Observable<Appointment[]> {
    const url = "http://localhost:8080/api/appointment/all";
    return this.http.get<Appointment[]>(url, { withCredentials: true });
  }

  confirmAppointment(id: number): Observable<string> {
    const url = "http://localhost:8080/api/appointment/"+id+"/confirm";
    return this.http.post(url, null, { withCredentials: true, responseType: 'text' });
  }

}
