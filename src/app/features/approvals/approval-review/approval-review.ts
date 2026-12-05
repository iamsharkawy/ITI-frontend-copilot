import { httpResource } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable, finalize } from 'rxjs';
import { ApprovalsApi } from '../../../core/api/approvals.api';
import {
  RequestChanges,
  RequestInput,
  ServiceRequest,
  ServiceRequestDetails,
} from '../../../core/api/models';
import { errorMessage } from '../../../core/http/error-message';
import { RequestSummary } from '../../../shared/ui/request-summary';
import { CATEGORY_OPTIONS } from '../../../shared/util/labels';
import { requestForm, toRequestInput } from '../../requests/request-form/request-form';

/** Only the fields the supervisor really changed: the backend keeps the others as they are. */
export function changedFields(original: ServiceRequest, edited: RequestInput): RequestChanges {
  const changes: RequestChanges = {};
  if (edited.category !== original.category) {
    changes.category = edited.category;
  }
  if ((edited.customerReference ?? '') !== (original.customerReference ?? '')) {
    changes.customerReference = edited.customerReference;
  }
  if (edited.cardLastFour && edited.cardLastFour !== original.cardLastFour) {
    changes.cardLastFour = edited.cardLastFour;
  }
  if (edited.description !== original.description.trim()) {
    changes.description = edited.description;
  }
  return changes;
}

type Mode = 'idle' | 'reject' | 'edit';

@Component({
  selector: 'app-approval-review',
  imports: [RouterLink, ReactiveFormsModule, RequestSummary],
  templateUrl: './approval-review.html',
})
export class ApprovalReview {
  private readonly api = inject(ApprovalsApi);

  /** Bound from the :id route parameter. */
  readonly id = input.required<string>();

  protected readonly details = httpResource<ServiceRequestDetails>(
    () => `/api/requests/${this.id()}`,
  );
  protected readonly mode = signal<Mode>('idle');
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly notice = signal<string | null>(null);

  protected readonly reason = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(500)],
  });
  protected readonly editForm = requestForm();
  protected readonly categories = CATEGORY_OPTIONS;
  protected readonly errorMessage = errorMessage;

  protected show(mode: Mode): void {
    this.error.set(null);
    if (mode === 'edit') {
      const request = this.details.value()!.request;
      this.editForm.reset({
        category: request.category,
        customerReference: request.customerReference ?? '',
        cardLastFour: request.cardLastFour ?? '',
        description: request.description,
      });
    }
    this.mode.set(mode);
  }

  protected isCard(): boolean {
    return this.editForm.controls.category.value === 'CARD_SERVICE';
  }

  protected approve(): void {
    this.run(
      this.api.approve(this.id()),
      () => 'Approved. You can now run the simulated execution.',
    );
  }

  protected reject(): void {
    if (this.reason.invalid) {
      this.reason.markAsTouched();
      return;
    }
    this.run(
      this.api.reject(this.id(), this.reason.value.trim()),
      () => 'Rejected. The employee can see your reason.',
    );
  }

  protected editAndApprove(): void {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }
    const original = this.details.value()!.request;
    const changes = changedFields(original, toRequestInput(this.editForm.getRawValue()));
    if (Object.keys(changes).length === 0) {
      this.error.set('Change at least one field, or use Approve.');
      return;
    }
    this.run(
      this.api.editAndApprove(this.id(), changes),
      () => 'Your changes were saved and the request is approved.',
    );
  }

  protected execute(): void {
    this.run(this.api.execute(this.id()), (result) => result.message);
  }

  private run<T>(action: Observable<T>, success: (result: T) => string): void {
    this.busy.set(true);
    this.error.set(null);
    this.notice.set(null);
    action.pipe(finalize(() => this.busy.set(false))).subscribe({
      next: (result) => {
        this.notice.set(success(result));
        this.mode.set('idle');
        this.details.reload();
      },
      error: (err: unknown) => this.error.set(errorMessage(err)),
    });
  }
}
