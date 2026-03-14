
import { ErrorHandler, Injectable } from '@angular/core';
import { ApiError } from '../models/api-error.model';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  handleError(error: any): void {
    const apiError: ApiError = {
      statusCode: error?.status || 500,
      message: error?.message || 'Unexpected error occurred',
      errors: error?.errors
    };

    console.error('Global Error:', apiError);
  }
}
