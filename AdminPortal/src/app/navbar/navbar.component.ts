import { Component, inject } from '@angular/core';
import { LoginService } from '../login.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  standalone: false,
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent {
  private loginService = inject(LoginService);
  private router = inject(Router);


  loggedIn: boolean;

	constructor() {
		if(localStorage.getItem('PortalAdminHasLoggedIn') == '') {
			this.loggedIn = false;
		} else {
			this.loggedIn = true;
		}
	}

	logout(){
		this.loginService.logout().subscribe({
			next: () => {
				localStorage.setItem('PortalAdminHasLoggedIn', '');
				this.router.navigate(['/login']).then(() => location.reload());
			},
			error: err => console.log(err)
		});
	}

	getDisplay() {
    if(!this.loggedIn){
      return "none";
    } else {
      return "";
    }
  }

}
