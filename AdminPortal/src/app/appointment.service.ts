import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Appointment } from './models';


@Injectable()
export class AppointmentService {

  constructor (private http: HttpClient){}

  getAppointmentList() {
    let url = "http://localhost:8080/api/appointment/all";
    return this.http.get<Appointment[]>(url, { withCredentials: true });
  }

  confirmAppointment(id: number) {
    let url = "http://localhost:8080/api/appointment/"+id+"/confirm";
    return this.http.get(url, { withCredentials: true, responseType: 'text' });
  }

}
