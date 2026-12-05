import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { DecisionResponse, ExecutionResponse, RequestChanges } from './models';

/** Supervisor actions. The backend enforces the role; the UI only hides what the user cannot do. */
@Injectable({ providedIn: 'root' })
export class ApprovalsApi {
  private readonly http = inject(HttpClient);

  approve(id: string): Observable<DecisionResponse> {
    return this.http.post<DecisionResponse>(`/api/approvals/${id}/approve`, {});
  }

  reject(id: string, reason: string): Observable<DecisionResponse> {
    return this.http.post<DecisionResponse>(`/api/approvals/${id}/reject`, { reason });
  }

  editAndApprove(id: string, changes: RequestChanges): Observable<DecisionResponse> {
    return this.http.post<DecisionResponse>(`/api/approvals/${id}/edit-and-approve`, changes);
  }

  execute(id: string): Observable<ExecutionResponse> {
    return this.http.post<ExecutionResponse>(`/api/approvals/${id}/execute`, {});
  }
}
