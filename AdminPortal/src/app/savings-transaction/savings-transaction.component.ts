import { Component, inject, signal } from '@angular/core';
import {UserService} from '../user.service';
import { Transaction } from '../models';
import { ActivatedRoute, Params } from '@angular/router';


@Component({
  selector: 'app-savings-transaction',
  templateUrl: './savings-transaction.component.html',
  standalone: false,
  styleUrls: ['./savings-transaction.component.css']
})
export class SavingsTransactionComponent {
  private route = inject(ActivatedRoute);
  private userService = inject(UserService);


  username: string = '';
	savingsTransactionList = signal<Transaction[]>([]);

	constructor() {
		this.route.params.subscribe((params: Params) => {
     		this.username = params['username'];
		});

		this.getSavingsTransactionList();
	}

	getSavingsTransactionList() {
		this.userService.getSavingsTransactionList(this.username).subscribe(
			res => {
        		this.savingsTransactionList.set(res);
      		},
      		error => console.log(error)
		)
	}

}
