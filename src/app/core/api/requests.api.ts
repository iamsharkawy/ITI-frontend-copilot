import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { RequestInput, ServiceRequest } from './models';

/** Employee side of the service-request workflow. Reads use httpResource in the components. */
@Injectable({ providedIn: 'root' })
export class RequestsApi {
  private readonly http = inject(HttpClient);

  create(input: RequestInput): Observable<ServiceRequest> {
    return this.http.post<ServiceRequest>('/api/requests', input);
  }

  submit(id: string): Observable<ServiceRequest> {
    return this.http.post<ServiceRequest>(`/api/requests/${id}/submit`, {});
  }
}
