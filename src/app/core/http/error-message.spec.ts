import { HttpErrorResponse } from '@angular/common/http';
import { errorMessage } from './error-message';

const fail = (status: number, error: unknown = null) => new HttpErrorResponse({ status, error });

describe('errorMessage', () => {
  it('explains that the server cannot be reached', () => {
    expect(errorMessage(fail(0))).toContain('Cannot reach the server');
  });

  it('lists validation errors with readable field names', () => {
    const message = errorMessage(
      fail(400, {
        message: 'Validation failed',
        violations: [{ field: 'cardLastFour', message: 'must be exactly 4 digits' }],
      }),
    );
    expect(message).toBe('Card last four digits must be exactly 4 digits.');
  });

  it('uses the backend message when there is one', () => {
    expect(errorMessage(fail(409, { message: 'Request is not pending approval' }))).toBe(
      'Request is not pending approval',
    );
  });

  it('gives a friendly text for a plain 403', () => {
    expect(errorMessage(fail(403, { message: 'Access denied' }))).toBe(
      'You are not allowed to do this.',
    );
  });

  it('falls back for unknown errors', () => {
    expect(errorMessage(new Error('boom'))).toContain('Something went wrong');
  });
});
