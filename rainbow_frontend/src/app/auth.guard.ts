import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot,CanActivate, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from './core/services/auth-service';



@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(

    private authService: AuthService,
    public router: Router
  ) { }

  // canActivate(
  //   next: ActivatedRouteSnapshot,
  //   state: RouterStateSnapshot): Observable<boolean> | Promise<boolean> | boolean {
  //   if (this.authService.isLoggedIn !== true) {
  
  //     this.router.navigate(['login'])
  //   }
  //   return true;
  // }
  canActivate(
  next: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
): boolean {

  const token = this.authService.getToken();

  if (!token || this.authService.isTokenExpired(token)) {

    this.authService.doLogout();

    this.router.navigate(['/login'], {
      queryParams: { returnUrl: state.url }
    });

    return false;
  }

  return true;
}
}
