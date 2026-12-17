import { Component, inject } from '@angular/core';
import {UserService} from '../user.service';
import { Transaction } from '../models';
import { ActivatedRoute, Params } from '@angular/router';

@Component({
  selector: 'app-primary-transaction',
  templateUrl: './primary-transaction.component.html',
  standalone: false,
  styleUrls: ['./primary-transaction.component.css']
})
export class PrimaryTransactionComponent {
  private route = inject(ActivatedRoute);
  private userService = inject(UserService);


  username: string = '';
	primaryTransactionList: Transaction[] = [];

	constructor() {
		this.route.params.subscribe((params: Params) => {
     		this.username = params['username'];
		});

		this.getPrimaryTransactionList();
	}

	getPrimaryTransactionList() {
		this.userService.getPrimaryTransactionList(this.username).subscribe(
			res => {
        		this.primaryTransactionList = res;
      		},
      		error => console.log(error)
		)
	}

}
