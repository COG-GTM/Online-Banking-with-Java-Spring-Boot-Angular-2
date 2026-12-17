import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../user.service';
import { User } from '../models';

@Component({
  selector: 'app-user-account',
  templateUrl: './user-account.component.html',
  standalone: false,
  styleUrls: ['./user-account.component.css']
})
export class UserAccountComponent {
  	private userService = inject(UserService);
  	private router = inject(Router);


  	userList = signal<User[]>([]);
	
	constructor() {
		this.getUsers();
	}

	getUsers() {
		this.userService.getUsers().subscribe(
			res => {
        		this.userList.set(res);
      		},
      		error => console.log(error)
		)
	}

	onSelectPrimary(username: string) {
    	this.router.navigate(['/primaryTransaction', username]);
  	}	

  	onSelectSavings(username: string) {
    	this.router.navigate(['/savingsTransaction', username]);
  	}	

  	enableUser(username: string) {
  		this.userService.enableUser(username).subscribe({
  			next: () => location.reload(),
  			error: error => console.log(error)
  		});
  	}

  	disableUser(username: string) {
  		this.userService.disableUser(username).subscribe({
  			next: () => location.reload(),
  			error: error => console.log(error)
  		});
  	}


}
