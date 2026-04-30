import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from 'src/environments/environment';
import { UpdateEmployment } from '../models/dtos/update-record-dtos';
import { UpdateProfileResponse } from '../models/response/response';
import { User } from '../models/entities/entities';


const token = localStorage.getItem('token');
let headers = new HttpHeaders().set('Content-Type', 'application/json');
headers = headers.set('Authorization', `Bearer ${token}`);
const httpOptions = { headers };

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
    private updateEmplouymentUrl = environment.baseurl+'/all/updateEmployment';
    private updateUserUrl = environment.baseurl+'/all/updateUserDetails';


  constructor(
    private http: HttpClient,
  ) { }


  updateEmployment(updateRequest:UpdateEmployment): Observable<UpdateProfileResponse>{
    return this.http.put<UpdateProfileResponse>(this.updateEmplouymentUrl,updateRequest,httpOptions).pipe(
      map((response: UpdateProfileResponse) => {
       return response;
      }),
      )
  }

    updateUser(updateRequest:User): Observable<UpdateProfileResponse>{
    return this.http.put<UpdateProfileResponse>(this.updateUserUrl,updateRequest,httpOptions).pipe(
      map((response: UpdateProfileResponse) => {
       return response;
      }),
      )
  }
  
  
}
