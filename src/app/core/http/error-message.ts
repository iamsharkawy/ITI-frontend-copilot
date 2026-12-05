import { HttpErrorResponse } from '@angular/common/http';
import { ApiError } from '../api/models';
import { fieldLabel } from '../../shared/util/labels';

/** Turns any HTTP failure into one sentence a user can act on. */
export function errorMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'Something went wrong. Please try again.';
  }
  if (error.status === 0) {
    return 'Cannot reach the server. Make sure the backend is running on port 8080.';
  }
  const body = error.error as Partial<ApiError> | null;
  if (body?.violations?.length) {
    return body.violations.map((v) => `${fieldLabel(v.field)} ${v.message}.`).join(' ');
  }
  if (error.status === 403) {
    return body?.message && body.message !== 'Access denied'
      ? body.message
      : 'You are not allowed to do this.';
  }
  if (error.status === 429) {
    return body?.message ?? 'Too many attempts. Please wait a moment and try again.';
  }
  return body?.message ?? `The request failed (${error.status}).`;
}
