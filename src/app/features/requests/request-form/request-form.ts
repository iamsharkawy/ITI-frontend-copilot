import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Observable, finalize, switchMap } from 'rxjs';
import { RequestCategory, RequestInput, ServiceRequest } from '../../../core/api/models';
import { RequestsApi } from '../../../core/api/requests.api';
import { errorMessage } from '../../../core/http/error-message';
import { DraftHandoff } from '../../../shared/util/draft-handoff';
import { CATEGORY_OPTIONS, fieldLabel } from '../../../shared/util/labels';

/** Same rule as the backend: a card request needs the card's last four digits. */
export function cardDigitsRequired(group: AbstractControl): ValidationErrors | null {
  const category = group.get('category')?.value as RequestCategory | null;
  const digits = group.get('cardLastFour')?.value as string;
  return category === 'CARD_SERVICE' && !digits ? { cardDigitsRequired: true } : null;
}

export function requestForm() {
  return new FormGroup(
    {
      category: new FormControl<RequestCategory | null>(null, Validators.required),
      customerReference: new FormControl('', {
        nonNullable: true,
        validators: [Validators.maxLength(40), Validators.pattern(/^[A-Za-z0-9-]*$/)],
      }),
      cardLastFour: new FormControl('', {
        nonNullable: true,
        validators: [Validators.pattern(/^\d{4}$/)],
      }),
      description: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.maxLength(2000)],
      }),
    },
    { validators: cardDigitsRequired },
  );
}

/** Builds the API body: the card digits are only sent for card requests. */
export function toRequestInput(value: ReturnType<typeof requestForm>['value']): RequestInput {
  const category = value.category as RequestCategory;
  return {
    category,
    customerReference: value.customerReference?.trim() || null,
    cardLastFour: category === 'CARD_SERVICE' ? value.cardLastFour || null : null,
    description: (value.description ?? '').trim(),
  };
}

@Component({
  selector: 'app-request-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './request-form.html',
})
export class RequestForm {
  private readonly api = inject(RequestsApi);
  private readonly router = inject(Router);

  protected readonly form = requestForm();
  protected readonly categories = CATEGORY_OPTIONS;
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly fromCopilot = signal(false);
  protected readonly missingFields = signal<string[]>([]);
  protected readonly fieldLabel = fieldLabel;

  constructor() {
    const draft = inject(DraftHandoff).take();
    if (draft) {
      this.fromCopilot.set(true);
      this.missingFields.set(draft.missingFields);
      this.form.patchValue({ category: draft.category, description: draft.description });
    }
  }

  protected isCard(): boolean {
    return this.form.controls.category.value === 'CARD_SERVICE';
  }

  protected save(submit: boolean): void {
    this.error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const input = toRequestInput(this.form.getRawValue());
    if (submit && !input.customerReference) {
      this.error.set('Add the customer reference before sending the request for approval.');
      return;
    }

    let flow: Observable<ServiceRequest> = this.api.create(input);
    if (submit) {
      flow = flow.pipe(switchMap((created) => this.api.submit(created.id)));
    }
    this.saving.set(true);
    flow.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: (request) => void this.router.navigate(['/requests', request.id]),
      error: (err: unknown) => this.error.set(errorMessage(err)),
    });
  }
}
