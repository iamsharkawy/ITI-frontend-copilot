import { httpResource } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ServiceRequestDetails } from '../../../core/api/models';
import { RequestsApi } from '../../../core/api/requests.api';
import { errorMessage } from '../../../core/http/error-message';
import { RequestSummary } from '../../../shared/ui/request-summary';

@Component({
  selector: 'app-request-detail',
  imports: [RouterLink, RequestSummary],
  templateUrl: './request-detail.html',
})
export class RequestDetail {
  private readonly api = inject(RequestsApi);

  /** Bound from the :id route parameter. */
  readonly id = input.required<string>();

  protected readonly details = httpResource<ServiceRequestDetails>(
    () => `/api/requests/${this.id()}`,
  );
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly errorMessage = errorMessage;

  protected submit(): void {
    this.busy.set(true);
    this.error.set(null);
    this.api
      .submit(this.id())
      .pipe(finalize(() => this.busy.set(false)))
      .subscribe({
        next: () => this.details.reload(),
        error: (err: unknown) => this.error.set(errorMessage(err)),
      });
  }
}
