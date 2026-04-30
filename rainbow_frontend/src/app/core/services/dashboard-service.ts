import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Observable } from 'rxjs/internal/Observable';
import { forkJoin, map,of,switchMap } from 'rxjs';
import { AddOrgEmployeeDto, AddPlanDto, PaymentDto } from '../models/dtos/add-record-dtos';
import { User } from '../models/entities/entities';
import { AddPlansResponse, MakePaymentResponse, QuotationResponse, UpdatePaymentResponse } from '../models/response/response';


const token = localStorage.getItem('token');
let headers = new HttpHeaders().set('Content-Type', 'application/json');
headers = headers.set('Authorization', `Bearer ${token}`);
const httpOptions = { headers };


@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private kpiUrl = environment.baseurl+'/all/listUserKpis';
  
  private listEmployeesUrl = environment.baseurl + '/org/listOrganizationEmployees';
  private getOrgQuoteUrl = environment.baseurl + '/org/orgQuotation';
  private makeOrgPaymentUrl = environment.baseurl + '/all/init/payment';
   private updateOrgPaymentUrl = environment.baseurl + '/all/update/payment';


  constructor(
    private http: HttpClient,
  ) { }


  getOrganizationEmployees(
  page: number = 0,
  size: number = 5,
  maxRecords: number = 5000,
  backendPageSize: number = 5000
): Observable<{ content: User[]; total: number; }> {
  const fetchPage = (pageIndex: number, pageSize: number): Observable<any> => {
    const params: any = { page: String(pageIndex), size: String(pageSize) };
    return this.http.get<any>(this.listEmployeesUrl, { ...httpOptions, params });
  };

  return fetchPage(0, backendPageSize).pipe(
    switchMap((firstRes: any) => {
      const firstUsers: User[] = firstRes?.users ?? firstRes?.data ?? firstRes?.content ?? [];
      const totalFromBackend = Number(
        firstRes?.totalElements ??
        firstRes?.total ??
        firstRes?.totalObjects ??
        firstRes?.links?.totalObjects ??
        0
      );

      // Backend returned full list without pagination metadata
      if (
        !firstRes?.totalElements &&
        !firstRes?.total &&
        !firstRes?.totalObjects &&
        !firstRes?.links?.totalObjects &&
        Array.isArray(firstUsers)
      ) {
        const total = Math.min(firstUsers.length, maxRecords);
        const start = page * size;

        return of({
          content: firstUsers.slice(start, start + size) as User[],
          total
        });
      }

      const safeTotal = Math.min(totalFromBackend || firstUsers.length, maxRecords);
      const totalPagesToFetch = Math.ceil(safeTotal / backendPageSize);

      if (totalPagesToFetch <= 1) {
        const start = page * size;
        return of({
          content: firstUsers.slice(start, start + size) as User[],
          total: safeTotal
        });
      }

      const requests: Observable<any>[] = [];
      for (let i = 1; i < totalPagesToFetch; i++) {
        requests.push(fetchPage(i, backendPageSize));
      }

      return forkJoin(requests).pipe(
        map((responses: any[]) => {
          const allUsers: User[] = [
            ...firstUsers,
            ...responses.flatMap((res: any) => res?.users ?? res?.data ?? res?.content ?? [])
          ].slice(0, maxRecords);

          const start = page * size;

          return {
            content: allUsers.slice(start, start + size) as User[],
            total: safeTotal
          };
        })
      );
    })
  );
}



   getOrgQuote(currency:string): Observable<QuotationResponse>{
     let gUrl = `${this.getOrgQuoteUrl}/${currency}`;
    return this.http.get<QuotationResponse>(gUrl,httpOptions).pipe(
      map((response: QuotationResponse) => {
       return response;
      }),
      )
  }

    makePayment(payments: PaymentDto[]): Observable<MakePaymentResponse> {
    return this.http.post<MakePaymentResponse>(this.makeOrgPaymentUrl, payments, httpOptions).pipe(
      map((response: MakePaymentResponse) => {
       return response;
      }),
      )
     }

    updatePayment(paymentReference: string): Observable<UpdatePaymentResponse> {
      let uUrl = `${this.updateOrgPaymentUrl}/${paymentReference}`;
    return this.http.put<UpdatePaymentResponse>(uUrl,{}, httpOptions).pipe(
      map((response: UpdatePaymentResponse) => {
       return response;
      }),
      )
     }


  
}
