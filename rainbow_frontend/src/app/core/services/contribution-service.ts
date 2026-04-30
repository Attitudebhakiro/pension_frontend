import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, forkJoin, map, of, switchMap } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ContributionResponse } from '../models/response/response';
import { Contribution } from '../models/entities/entities';


const token = localStorage.getItem('token');
let headers = new HttpHeaders().set('Content-Type', 'application/json');
headers = headers.set('Authorization', `Bearer ${token}`);
const httpOptions = { headers };

@Injectable({
  providedIn: 'root',
})
export class ContributionService {
   private listContributionsUrl = environment.baseurl + '/org/listOrgContributions';

  constructor(
    private http: HttpClient,
  ) { }


      getContributions(
      page: number = 0,
      size: number = 5,
      maxRecords: number = 5000,
      backendPageSize: number = 5000
    ): Observable<ContributionResponse> {
      const fetchPage = (pageIndex: number, pageSize: number): Observable<any> => {
        const params: any = { page: String(pageIndex), size: String(pageSize) };
        return this.http.get<any>(this.listContributionsUrl, { ...httpOptions, params });
      };

      return fetchPage(0, backendPageSize).pipe(
        switchMap((firstRes: any) => {
          const firstContributions: Contribution[] =
            firstRes?.data ?? firstRes?.content ?? firstRes?.contributions ?? [];

          const totalFromBackend = Number(
            firstRes?.totalObjects ??
            firstRes?.totalElements ??
            firstRes?.total ??
            firstRes?.links?.totalObjects ??
            0
          );

          // Backend returned full list without pagination metadata
          if (
            !firstRes?.totalObjects &&
            !firstRes?.totalElements &&
            !firstRes?.total &&
            !firstRes?.links?.totalObjects &&
            Array.isArray(firstContributions)
          ) {
            const safeTotal = Math.min(firstContributions.length, maxRecords);
            const start = page * size;
            const pagedData = firstContributions.slice(start, start + size);

            return of({
              data: pagedData,
              totalPages: Math.ceil(safeTotal / size),
              totalObjects: safeTotal,
              currentPage: page,
              pageSize: size
            } as ContributionResponse);
          }

          const safeTotal = Math.min(totalFromBackend || firstContributions.length, maxRecords);
          const totalPagesToFetch = Math.ceil(safeTotal / backendPageSize);

          if (totalPagesToFetch <= 1) {
            const start = page * size;
            const pagedData = firstContributions.slice(start, start + size);

            return of({
              data: pagedData,
              totalPages: Math.ceil(safeTotal / size),
              totalObjects: safeTotal,
              currentPage: page,
              pageSize: size
            } as ContributionResponse);
          }

          const requests: Observable<any>[] = [];
          for (let i = 1; i < totalPagesToFetch; i++) {
            requests.push(fetchPage(i, backendPageSize));
          }

          return forkJoin(requests).pipe(
            map((responses: any[]) => {
              const allContributions: Contribution[] = [
                ...firstContributions,
                ...responses.flatMap((res: any) => res?.data ?? res?.content ?? res?.contributions ?? [])
              ].slice(0, maxRecords);

              const start = page * size;
              const pagedData = allContributions.slice(start, start + size);

              return {
                data: pagedData,
                totalPages: Math.ceil(safeTotal / size),
                totalObjects: safeTotal,
                currentPage: page,
                pageSize: size
              } as ContributionResponse;
            })
          );
        })
      );
    }

  
}
