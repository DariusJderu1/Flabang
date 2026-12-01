import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
    const url = new URL(request.url, window.location.origin);
    const api = new URL(API_BASE_URL);
    const isApiRequest = url.origin === api.origin &&
        (url.pathname === api.pathname || url.pathname.startsWith(`${api.pathname}/`));
    const isAuthRequest = url.pathname === `${api.pathname}/auth/login` ||
        url.pathname === `${api.pathname}/auth/register`;
    if (!isApiRequest || isAuthRequest) return next(request);

    const auth = inject(AuthService);
    const token = auth.getToken();
    const authenticatedRequest = token
        ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
        : request;

    return next(authenticatedRequest).pipe(
        catchError((error: unknown) => {
  
            if(error instanceof HttpErrorResponse && error.status === 401 &&
                token && auth.getToken() === token) {
                auth.logout();
            }
            
            return throwError(() => error);
        }),
    );
};
