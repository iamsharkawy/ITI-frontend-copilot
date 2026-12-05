import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ServiceRequest } from '../../../core/api/models';
import { errorMessage } from '../../../core/http/error-message';
import { StatusBadge } from '../../../shared/ui/status-badge';
import { CATEGORY_LABELS } from '../../../shared/util/labels';

@Component({
  selector: 'app-request-list',
  imports: [RouterLink, DatePipe, StatusBadge],
  templateUrl: './request-list.html',
})
export class RequestList {
  protected readonly requests = httpResource<ServiceRequest[]>(() => '/api/requests/mine', {
    defaultValue: [],
  });
  protected readonly categoryLabels = CATEGORY_LABELS;
  protected readonly errorMessage = errorMessage;
}
