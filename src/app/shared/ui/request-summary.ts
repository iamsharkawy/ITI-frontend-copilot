import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { HistoryEntry, ServiceRequestDetails } from '../../core/api/models';
import { CATEGORY_LABELS, STATUS_LABELS, fieldLabel } from '../util/labels';
import { StatusBadge } from './status-badge';

/** The fields and the full history of one request, used by both the employee and the supervisor pages. */
@Component({
  selector: 'app-request-summary',
  imports: [DatePipe, StatusBadge],
  templateUrl: './request-summary.html',
})
export class RequestSummary {
  readonly details = input.required<ServiceRequestDetails>();

  protected readonly categoryLabels = CATEGORY_LABELS;

  protected describe(entry: HistoryEntry): string {
    if (entry.field === 'status') {
      const to = STATUS_LABELS[entry.newValue as keyof typeof STATUS_LABELS] ?? entry.newValue;
      return entry.oldValue ? `Status changed to ${to}` : `Created as ${to}`;
    }
    return `${fieldLabel(entry.field)} changed`;
  }

  protected detail(entry: HistoryEntry): string | null {
    if (entry.field === 'status' || entry.field === 'description') {
      return null;
    }
    return `${entry.oldValue ?? '—'} → ${entry.newValue ?? '—'}`;
  }
}
