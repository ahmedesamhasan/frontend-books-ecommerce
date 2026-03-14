import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { NotificationService } from '../services/notification.service';

@Injectable()
export class ResponsePopupInterceptor implements HttpInterceptor {
  constructor(private notificationService: NotificationService) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      tap((event: HttpEvent<any>) => {
        if (!(event instanceof HttpResponse)) {
          return;
        }

        const method = request.method.toUpperCase();
        const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
        const shouldSkipToast = request.url.includes('/ai');

        if (isMutating && !shouldSkipToast) {
          const successMessage = event.body?.message || 'Operation completed successfully.';
          this.notificationService.showSuccess(successMessage);
        }
      }),
      catchError((error: HttpErrorResponse) => {
        const errorMessage =
          error.error instanceof ErrorEvent
            ? error.error.message || 'An unknown error occurred.'
            : error.error?.message ||
              error.message ||
              `Error Code: ${error.status}. Please try again later.`;

        this.notificationService.showError(errorMessage);
        return throwError(() => error);
      }),
    );
  }
}
