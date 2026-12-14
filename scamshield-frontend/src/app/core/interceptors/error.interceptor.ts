import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'An unexpected error occurred.';
      if (error.status === 0) {
        message = 'Unable to reach the server. Please check your connection and try again.';
      } else if (error.status >= 500) {
        message = 'The server encountered an error. Please try again shortly.';
      } else if (error.status === 404) {
        message = 'The requested resource was not found.';
      } else if (error.error?.message) {
        message = error.error.message;
      }
      return throwError(() => ({ ...error, userMessage: message }));
    }),
  );
};
