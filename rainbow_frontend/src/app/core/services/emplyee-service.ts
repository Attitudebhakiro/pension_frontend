import { Injectable } from '@angular/core';
import { Observable, forkJoin, map, of, switchMap } from 'rxjs';
import { AddEmploymentDto, AddOrgEmployeeDto } from '../models/dtos/add-record-dtos';
import { AddEmployeesResponse, AddEmploymentResponse, EmploymentResponse } from '../models/response/response';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { Employment } from '../models/entities/entities';

const token = localStorage.getItem('token');
let headers = new HttpHeaders().set('Content-Type', 'application/json');
headers = headers.set('Authorization', `Bearer ${token}`);
const httpOptions = { headers };

@Injectable({
  providedIn: 'root',
})
export class EmployeeService {
  private addEmployeesUrl = environment.baseurl+'/org/addOrganizationEmployees';
  private addEmploymentsUrl = environment.baseurl+'/org/addEmployment';
  private listEmploymentsUrl = environment.baseurl+'/org/listEmploymentDetails';

    constructor(
    private http: HttpClient,
  ) { }

  addEmployee(employees: AddOrgEmployeeDto[]): Observable<AddEmployeesResponse> {
    return this.http.post<AddEmployeesResponse>(this.addEmployeesUrl, employees, httpOptions).pipe(
      map((response: AddEmployeesResponse) => {
       return response;
      }),
      )
  }


  addEmployees(employees: AddOrgEmployeeDto[]): Observable<AddEmployeesResponse> {
  return this.http.post<any>(this.addEmployeesUrl, employees, httpOptions).pipe(
    map((res: any) => {
      return {
        code: String(res?.code ?? ''),
        employees: Array.isArray(res?.employees)
          ? res.employees.map((item: any) => ({
              message: String(item?.message ?? ''),
              email: String(item?.email ?? '')
            }))
          : []
      } as AddEmployeesResponse;
    })
  );
}

addEmployments(employments: AddEmploymentDto[]): Observable<AddEmploymentResponse> {
  return this.http.post<any>(this.addEmploymentsUrl, employments, httpOptions).pipe(
    map((res: any) => {
      return {
        errorDetails: Array.isArray(res?.errorDetails)
          ? res.errorDetails.map((item: any) => ({
              email: String(item?.email ?? ''),
              message: String(item?.message ?? '')
            }))
          : [],
        failureCount: Number(res?.failureCount ?? 0),
        successDetails: Array.isArray(res?.successDetails)
          ? res.successDetails.map((item: any) => ({
              email: String(item?.email ?? ''),
              message: String(item?.message ?? '')
            }))
          : [],
        code: String(res?.code ?? ''),
        successCount: Number(res?.successCount ?? 0),
        message: String(res?.message ?? '')
      } as AddEmploymentResponse;
    })
  );
}

getEmployments(
  page: number = 0,
  size: number = 5,
  maxRecords: number = 5000,
  backendPageSize: number = 5000
): Observable<EmploymentResponse> {
  const fetchPage = (pageIndex: number, pageSize: number): Observable<any> => {
    const params: any = { page: String(pageIndex), size: String(pageSize) };
    return this.http.get<any>(this.listEmploymentsUrl, { ...httpOptions, params });
  };

  return fetchPage(0, backendPageSize).pipe(
    switchMap((firstRes: any) => {
      const mapEmployments = (raw: any[]): Employment[] =>
        (raw || []).map((e: any) => ({
          id: Number(e.id ?? null),
          employeeEmail: String(e.employeeEmail ?? e.email ?? ''),
          employeeName: String(e.employeeName ?? e.name ?? ''),
          companyName: String(e.companyName ?? ''),
          occupation: String(e.occupation ?? ''),
          startDate: String(e.startDate ?? ''),
          endDate: String(e.endDate ?? ''),
          currency: String(e.currency ?? ''),
          salary: e.salary ?? null,
          employmentType: String(e.employmentType ?? ''),
          current: e.current ?? null,
          createdAt: String(e.createdAt ?? ''),
          updatedAt: String(e.updatedAt ?? '')
        }));

      const firstRaw: any[] =
        firstRes?.data ??
        firstRes?.content ??
        firstRes?.employments ??
        (Array.isArray(firstRes) ? firstRes : []);

      const firstEmployments: Employment[] = mapEmployments(firstRaw);

      const totalFromBackend = Number(
        firstRes?.totalObjects ??
        firstRes?.totalElements ??
        firstRes?.total ??
        firstRes?.links?.totalObjects ??
        0
      );

      // backend returned a full list without pagination metadata
      if (
        !firstRes?.totalObjects &&
        !firstRes?.totalElements &&
        !firstRes?.total &&
        !firstRes?.links?.totalObjects &&
        Array.isArray(firstRaw)
      ) {
        const safeTotal = Math.min(firstEmployments.length, maxRecords);
        const start = page * size;
        const pagedData = firstEmployments.slice(start, start + size);

        return of({
          data: pagedData,
          totalPages: Math.ceil(safeTotal / size),
          totalObjects: safeTotal,
          currentPage: page,
          pageSize: size
        } as EmploymentResponse);
      }

      const safeTotal = Math.min(totalFromBackend || firstEmployments.length, maxRecords);
      const totalPagesToFetch = Math.ceil(safeTotal / backendPageSize);

      if (totalPagesToFetch <= 1) {
        const start = page * size;
        const pagedData = firstEmployments.slice(start, start + size);

        return of({
          data: pagedData,
          totalPages: Math.ceil(safeTotal / size),
          totalObjects: safeTotal,
          currentPage: page,
          pageSize: size
        } as EmploymentResponse);
      }

      const requests: Observable<any>[] = [];
      for (let i = 1; i < totalPagesToFetch; i++) {
        requests.push(fetchPage(i, backendPageSize));
      }

      return forkJoin(requests).pipe(
        map((responses: any[]) => {
          const allEmployments: Employment[] = [
            ...firstEmployments,
            ...responses.flatMap((res: any) =>
              mapEmployments(res?.data ?? res?.content ?? res?.employments ?? [])
            )
          ].slice(0, maxRecords);

          const start = page * size;
          const pagedData = allEmployments.slice(start, start + size);

          return {
            data: pagedData,
            totalPages: Math.ceil(safeTotal / size),
            totalObjects: safeTotal,
            currentPage: page,
            pageSize: size
          } as EmploymentResponse;
        })
      );
    })
  );
}
  
}
