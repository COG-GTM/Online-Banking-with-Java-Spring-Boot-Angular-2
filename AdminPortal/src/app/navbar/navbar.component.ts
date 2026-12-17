import { Component, inject } from '@angular/core';
import { LoginService } from '../login.service';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, of, throwError } from 'rxjs';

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
		// The backend invalidates the session before redirecting, so an HTTP error on the redirect target still means logged out;
		// only a network failure (status 0) means the logout never reached the server.
		this.loginService.logout().pipe(
			catchError((err: HttpErrorResponse) => err.status === 0 ? throwError(() => err) : of(''))
		).subscribe({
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
