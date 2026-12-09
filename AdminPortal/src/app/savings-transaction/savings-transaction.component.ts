import { Transaction } from '../models';
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import {UserService} from '../user.service';
import { ActivatedRoute, Params } from '@angular/router';


@Component({
    selector: 'app-savings-transaction',
    templateUrl: './savings-transaction.component.html',
    styleUrls: ['./savings-transaction.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class SavingsTransactionComponent implements OnInit {

  username:string;
	savingsTransactionList: Transaction[];

	constructor(private route: ActivatedRoute, private userService: UserService) {
		this.route.params.forEach((params: Params) => {
     		this.username = params['username'];
		});

		this.getSavingsTransactionList();
	}

	getSavingsTransactionList() {
		this.userService.getSavingsTransactionList(this.username).subscribe(
			res => {
        		this.savingsTransactionList = res;
      		},
      		error => console.log(error)
		)
	}

	ngOnInit() {}
}
