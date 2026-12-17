import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { SavingsTransactionComponent } from './savings-transaction.component';
import { LoginService } from '../login.service';
import { UserService } from '../user.service';
import { AppointmentService } from '../appointment.service';

describe('SavingsTransactionComponent', () => {
  let fixture: ComponentFixture<SavingsTransactionComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SavingsTransactionComponent],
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
    fixture = TestBed.createComponent(SavingsTransactionComponent);
  });

  it('loads savings transactions', () => {
    fixture.detectChanges();
    httpMock.expectOne(req => req.url.startsWith('http://localhost:8080/api/user/savings/transaction')).flush([
      { id: 1, date: '2017-06-02', description: 'Withdraw', type: 'Account', status: 'Finished', amount: 50, availableBalance: 950 }
    ]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Withdraw');
  });
});
