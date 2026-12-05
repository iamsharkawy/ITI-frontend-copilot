import { Component, computed, input } from '@angular/core';
import { RequestStatus } from '../../core/api/models';
import { STATUS_LABELS } from '../util/labels';

const TONES: Record<RequestStatus, string> = {
  DRAFT: 'bg-canvas text-muted',
  PENDING_APPROVAL: 'bg-warning/10 text-warning',
  APPROVED: 'bg-accent/10 text-accent',
  REJECTED: 'bg-danger/10 text-danger',
  EXECUTED: 'bg-success/10 text-success',
};

@Component({
  selector: 'app-status-badge',
  template: `<span
    class="inline-flex rounded-full px-3 py-1 text-xs font-medium"
    [class]="tone()"
    >{{ label() }}</span
  >`,
})
export class StatusBadge {
  readonly status = input.required<RequestStatus>();
  protected readonly label = computed(() => STATUS_LABELS[this.status()]);
  protected readonly tone = computed(() => TONES[this.status()]);
}
