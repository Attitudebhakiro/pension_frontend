import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, forkJoin, map, of, switchMap } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Plan } from '../models/entities/entities';
import { AddPlansResponse, PlanResponse } from '../models/response/response';
import { AddPlanDto } from '../models/dtos/add-record-dtos';


const token = localStorage.getItem('token');
let headers = new HttpHeaders().set('Content-Type', 'application/json');
headers = headers.set('Authorization', `Bearer ${token}`);
const httpOptions = { headers };

@Injectable({
  providedIn: 'root',
})
export class PlanService {
   private listPlansUrl = environment.baseurl + '/org/orgPlans';
   private addPlansUrl = environment.baseurl + '/org/addPlans';

  constructor(
    private http: HttpClient,
  ) { }

     addPlans(plans: AddPlanDto[]): Observable<AddPlansResponse> {
      return this.http.post<AddPlansResponse>(this.addPlansUrl, plans, httpOptions).pipe(
        map(res => res)
      );
    }
    
    getOrgPlans(
  page: number = 0,
  size: number = 5,
  maxRecords: number = 5000,
  backendPageSize: number = 5000
): Observable<PlanResponse> {
  const fetchPage = (pageIndex: number, pageSize: number): Observable<any> => {
    const params: any = { page: String(pageIndex), size: String(pageSize) };
    return this.http.get<any>(this.listPlansUrl, { ...httpOptions, params });
  };

  return fetchPage(0, backendPageSize).pipe(
    switchMap((firstRes: any) => {
      const mapPlans = (raw: any[]): Plan[] =>
        (raw || []).map((p: any) => ({
          id: Number(p.id ?? null),
          memberEmail: String(p.memberEmail ?? p.email ?? ''),
          partnerName: String(p.partnerName ?? p.partner ?? ''),
          organizationName: String(p.organizationName ?? p.orgName ?? p.organization?.name ?? ''),
          organizationReference: String(p.organizationReference ?? p.orgId ?? p.organizationReference?.id ?? ''),
          pensionType: (p.pensionType ?? p.pension ?? null) as any,
          personal: p.personal ?? p.pl ?? null,
          engaged: p.engaged ?? p.en ?? null
        }));

      const firstRaw: any[] =
        firstRes?.data ??
        firstRes?.content ??
        firstRes?.plans ??
        (Array.isArray(firstRes) ? firstRes : []);

      const firstPlans: Plan[] = mapPlans(firstRaw);

      const totalFromBackend = Number(
        firstRes?.totalObjects ??
        firstRes?.totalElements ??
        firstRes?.total ??
        firstRes?.links?.totalObjects ??
        0
      );

      // Backend returned a full list with no pagination metadata
      if (
        !firstRes?.totalObjects &&
        !firstRes?.totalElements &&
        !firstRes?.total &&
        !firstRes?.links?.totalObjects &&
        Array.isArray(firstRaw)
      ) {
        const safeTotal = Math.min(firstPlans.length, maxRecords);
        const start = page * size;
        const pagedData = firstPlans.slice(start, start + size);

        return of({
          data: pagedData,
          totalPages: Math.ceil(safeTotal / size),
          totalObjects: safeTotal,
          currentPage: page,
          pageSize: size
        } as PlanResponse);
      }

      const safeTotal = Math.min(totalFromBackend || firstPlans.length, maxRecords);
      const totalPagesToFetch = Math.ceil(safeTotal / backendPageSize);

      if (totalPagesToFetch <= 1) {
        const start = page * size;
        const pagedData = firstPlans.slice(start, start + size);

        return of({
          data: pagedData,
          totalPages: Math.ceil(safeTotal / size),
          totalObjects: safeTotal,
          currentPage: page,
          pageSize: size
        } as PlanResponse);
      }

      const requests: Observable<any>[] = [];
      for (let i = 1; i < totalPagesToFetch; i++) {
        requests.push(fetchPage(i, backendPageSize));
      }

      return forkJoin(requests).pipe(
        map((responses: any[]) => {
          const allPlans: Plan[] = [
            ...firstPlans,
            ...responses.flatMap((res: any) =>
              mapPlans(res?.data ?? res?.content ?? res?.plans ?? [])
            )
          ].slice(0, maxRecords);

          const start = page * size;
          const pagedData = allPlans.slice(start, start + size);

          return {
            data: pagedData,
            totalPages: Math.ceil(safeTotal / size),
            totalObjects: safeTotal,
            currentPage: page,
            pageSize: size
          } as PlanResponse;
        })
      );
    })
  );
}


  
}
