import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, map } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AddUserDto } from 'src/app/core/models/dtos/add-record-dtos';
import { LoginResponse, RegisterResponse, UserResponse } from '../models/response/response';

const token = localStorage.getItem('token');
let headers = new HttpHeaders().set('Content-Type', 'application/json');
headers = headers.set('Authorization', `Bearer ${token}`);
const httpOptions = { headers };

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private loginUrl = environment.baseurl+'/auth/login';
  private registerUrl = environment.baseurl+'/auth/signup';
  private userUrl = environment.baseurl+'/all/userDetails';
  
    constructor(
    private router: Router,
    private http: HttpClient
  ) { 
  }
     // login
    login(username : string, password : string): Observable<any>{
      return this.http.post<LoginResponse>(this.loginUrl,{username,password}).pipe(
        map((res: LoginResponse) => {
         return res || {}
        }),
        )
    }

        // register
    register(user : AddUserDto): Observable<any>{
      return this.http.post<RegisterResponse>(this.registerUrl,user).pipe(
        map((res: RegisterResponse) => {
         return res || {}
        }),
        )
    }

    getToken() {
      return localStorage.getItem('token');
    }
    
    getUsername(){
      return localStorage.getItem('username');
    }
    
    
    get isLoggedIn(): boolean {
      let authToken = localStorage.getItem('token');
          return (authToken !== null) ? true : false;
    }
    
    doLogout() {
      let removeToken = localStorage.removeItem('token');
      if (removeToken == null) {
        this.router.navigate(['login']);
      }
    }

    isTokenExpired(token: string): boolean {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.exp * 1000 < Date.now();
      } catch (e) {
        return true;
      }
    }

    getUser(username:string): Observable<UserResponse>{
      let prUrl = `${this.userUrl}/${username}`;
      return this.http.get<UserResponse>(prUrl,httpOptions).pipe(
        map((response: UserResponse) => {
         return response;
        }),
        )
    }

    getDecodedToken() {
    const token = localStorage.getItem('token');
    if (!token) return null;

    const payload = token.split('.')[1];
    return JSON.parse(atob(payload));
  }

  getName(): string | null {
    return this.getDecodedToken()?.name || null;
  }

  getRole(): string | null {
    return this.getDecodedToken()?.role || null;
  }

  
}
