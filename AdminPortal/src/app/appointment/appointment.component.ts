import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';

import { AppointmentService } from '../appointment.service';
import { Appointment } from '../models';

@Component({
  selector: 'app-appointment',
  imports: [DatePipe],
  templateUrl: './appointment.component.html',
})
export class AppointmentComponent {
  private readonly appointmentService = inject(AppointmentService);

  readonly appointmentList = toSignal(
    this.appointmentService.getAppointmentList().pipe(
      catchError((error) => {
        console.log(error);
        return of([] as Appointment[]);
      }),
    ),
    { initialValue: [] },
  );

  confirmAppointment(id: number) {
    this.appointmentService.confirmAppointment(id).subscribe();
    location.reload();
  }
}
