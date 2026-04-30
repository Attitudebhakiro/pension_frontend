import { inject, Injectable } from "@angular/core";
import { HttpHandler, HttpInterceptor, HttpInterceptorFn, HttpRequest } from "@angular/common/http";
import { AuthService } from "./core/services/auth-service";


export const InterceptorSkipHeader = 'X-Skip-Interceptor';
@Injectable({ providedIn: 'root' })

export class AuthInterceptor implements HttpInterceptor {
    constructor( private authService: AuthService,) { }

    intercept(req: HttpRequest<any>, next: HttpHandler) {
         console.log('AuthInterceptor fired');
        if (req.headers.has(InterceptorSkipHeader)) {
            const headers = req.headers.delete(InterceptorSkipHeader);
            return next.handle(req.clone({ headers }));
          }else{
            const authToken = this.authService.getToken();

            req = req.clone({
                setHeaders: {
                    Authorization: "Bearer " + authToken
                }
            });
            return next.handle(req);
          }
    
    }
}
// export const authInterceptor: HttpInterceptorFn = (req, next) => {
//      console.error('🔥 INTERCEPTOR FIRED');
//   console.log('Auth interceptor fired');

//   const authService = inject(AuthService);
//   const token = localStorage.clear

//   console.log('Token:', token);

//   if (token) {
//     req = req.clone({
//       setHeaders: {
//         Authorization: `Bearer ${token}`
//       }
//     });
//   }

//   return next(req);
// };