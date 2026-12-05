import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { CopilotApi } from '../../../core/api/copilot.api';
import { AskResponse, RequestDraft } from '../../../core/api/models';
import { errorMessage } from '../../../core/http/error-message';
import { DraftHandoff } from '../../../shared/util/draft-handoff';
import { CATEGORY_LABELS, fieldLabel, formatCitation } from '../../../shared/util/labels';

interface Exchange {
  question: string;
  response?: AskResponse;
  error?: string;
}

@Component({
  selector: 'app-ask',
  imports: [ReactiveFormsModule],
  templateUrl: './ask.html',
})
export class Ask {
  private readonly api = inject(CopilotApi);
  private readonly handoff = inject(DraftHandoff);
  private readonly router = inject(Router);

  protected readonly question = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(1000)],
  });
  protected readonly exchanges = signal<Exchange[]>([]);
  protected readonly loading = signal(false);

  protected readonly suggestions = [
    'What should a customer do if their debit card is lost or stolen?',
    'Which documents are needed to open a savings account?',
    'How does a customer dispute a card transaction?',
  ];

  protected readonly formatCitation = formatCitation;
  protected readonly fieldLabel = fieldLabel;
  protected readonly categoryLabels = CATEGORY_LABELS;

  protected ask(text: string = this.question.value): void {
    const question = text.trim();
    if (!question || question.length > 1000 || this.loading()) {
      return;
    }
    this.question.reset();
    this.loading.set(true);
    this.exchanges.update((list) => [...list, { question }]);

    this.api
      .ask(question)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => this.updateLast({ response }),
        error: (err: unknown) => this.updateLast({ error: errorMessage(err) }),
      });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.ask();
  }

  protected askOnEnter(event: Event): void {
    const key = event as KeyboardEvent;
    if (!key.shiftKey) {
      key.preventDefault();
      this.ask();
    }
  }

  protected createRequest(draft: RequestDraft): void {
    this.handoff.set(draft);
    void this.router.navigateByUrl('/requests/new');
  }

  private updateLast(patch: Partial<Exchange>): void {
    this.exchanges.update((list) =>
      list.map((item, i) => (i === list.length - 1 ? { ...item, ...patch } : item)),
    );
  }
}
