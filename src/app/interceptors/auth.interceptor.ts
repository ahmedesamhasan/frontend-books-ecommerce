import { HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { TokenStorageService } from '../core/services/token-storage.service';

const publicGetRoutes = ['/Books', '/Reviews/', '/categories/top', '/hero-books'];
const publicPostRoutes = ['/Users/Login', '/Users/Register'];

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private tokenStorage: TokenStorageService) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<any> {
    const token = this.tokenStorage.getToken();

    if (!token || this.isPublicRequest(request.url, request.method)) {
      return next.handle(request);
    }

    return next.handle(
      request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      }),
    );
  }

  private isPublicRequest(url: string, method: string): boolean {
    if (method === 'GET') {
      return publicGetRoutes.some((route) => url.includes(route));
    }

    if (method === 'POST') {
      return publicPostRoutes.some((route) => url.includes(route));
    }

    return false;
  }
}
