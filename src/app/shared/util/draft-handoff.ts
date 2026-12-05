import { Injectable, signal } from '@angular/core';
import { RequestDraft } from '../../core/api/models';

/** Passes the copilot's suggested draft to the new-request form, once. */
@Injectable({ providedIn: 'root' })
export class DraftHandoff {
  private readonly draft = signal<RequestDraft | null>(null);

  set(draft: RequestDraft): void {
    this.draft.set(draft);
  }

  take(): RequestDraft | null {
    const draft = this.draft();
    this.draft.set(null);
    return draft;
  }
}
