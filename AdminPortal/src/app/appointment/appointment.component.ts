import { Component, inject, signal } from '@angular/core';
import {AppointmentService} from '../appointment.service';
import { Appointment } from '../models';


@Component({
  selector: 'app-appointment',
  templateUrl: './appointment.component.html',
  standalone: false,
  styleUrls: ['./appointment.component.css']
})
export class AppointmentComponent {
  private appointmentService = inject(AppointmentService);


  appointmentList = signal<Appointment[]>([]);

	constructor() {
		this.getAppointmentList();
	}

	getAppointmentList() {
		this.appointmentService.getAppointmentList().subscribe(
			res => {
        		this.appointmentList.set(res);
      		},
      		error => console.log(error)
		)
	}	

	confirmAppointment(id: number) {
  		this.appointmentService.confirmAppointment(id).subscribe({
  			next: () => location.reload(),
  			error: error => console.log(error)
  		});
  	}

}
