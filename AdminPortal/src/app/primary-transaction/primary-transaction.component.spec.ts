import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { PrimaryTransactionComponent } from './primary-transaction.component';
import { LoginService } from '../login.service';
import { UserService } from '../user.service';
import { AppointmentService } from '../appointment.service';

describe('PrimaryTransactionComponent', () => {
  let fixture: ComponentFixture<PrimaryTransactionComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PrimaryTransactionComponent],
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
    fixture = TestBed.createComponent(PrimaryTransactionComponent);
  });

  it('loads primary transactions', () => {
    fixture.detectChanges();
    httpMock.expectOne(req => req.url.startsWith('http://localhost:8080/api/user/primary/transaction')).flush([
      { id: 1, date: '2017-06-01', description: 'Deposit', type: 'Account', status: 'Finished', amount: 100, availableBalance: 1100 }
    ]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Deposit');
    expect(fixture.nativeElement.textContent).toContain('06/01/2017');
  });
});
