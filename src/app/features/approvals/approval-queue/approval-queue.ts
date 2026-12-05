import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ServiceRequest } from '../../../core/api/models';
import { errorMessage } from '../../../core/http/error-message';
import { CATEGORY_LABELS } from '../../../shared/util/labels';

@Component({
  selector: 'app-approval-queue',
  imports: [RouterLink, DatePipe],
  templateUrl: './approval-queue.html',
})
export class ApprovalQueue {
  protected readonly queue = httpResource<ServiceRequest[]>(() => '/api/approvals/queue', {
    defaultValue: [],
  });
  protected readonly categoryLabels = CATEGORY_LABELS;
  protected readonly errorMessage = errorMessage;
}
