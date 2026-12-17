import { Component, inject } from '@angular/core';
import { LoginService } from '../login.service';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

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
		// The backend invalidates the session before its logout redirect, which can end in an error response.
		this.loginService.logout().pipe(
			finalize(() => {
				localStorage.setItem('PortalAdminHasLoggedIn', '');
				this.router.navigate(['/login']).then(() => location.reload());
			})
		).subscribe({ error: err => console.log(err) });
	}

	getDisplay() {
    if(!this.loggedIn){
      return "none";
    } else {
      return "";
    }
  }

}
