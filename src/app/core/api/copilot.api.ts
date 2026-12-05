import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AskResponse } from './models';

@Injectable({ providedIn: 'root' })
export class CopilotApi {
  private readonly http = inject(HttpClient);

  ask(question: string): Observable<AskResponse> {
    return this.http.post<AskResponse>('/api/copilot/ask', { question });
  }
}
