import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, map, switchMap } from 'rxjs';
import { CurrentUser, LoginResponse } from '../api/models';

interface Session {
  token: string;
  expiresAt: number;
  user: CurrentUser;
}

const STORAGE_KEY = 'copilot.session';

/**
 * Holds the signed-in user and the access token.
 * The token lives in sessionStorage (cleared when the tab closes) and is never logged.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly session = signal<Session | null>(readSession());

  readonly user = computed(() => this.session()?.user ?? null);
  readonly isSupervisor = computed(() => this.user()?.role === 'SUPERVISOR');

  /** The token, or null when there is none or it has expired. */
  token(): string | null {
    const session = this.session();
    return session && session.expiresAt > Date.now() ? session.token : null;
  }

  isLoggedIn(): boolean {
    return this.token() !== null;
  }

  login(username: string, password: string): Observable<CurrentUser> {
    return this.http.post<LoginResponse>('/api/auth/login', { username, password }).pipe(
      switchMap((login) =>
        this.http
          .get<CurrentUser>('/api/auth/me', {
            headers: { Authorization: `Bearer ${login.accessToken}` },
          })
          .pipe(
            map((user) => {
              this.store({
                token: login.accessToken,
                expiresAt: Date.now() + login.expiresIn * 1000,
                user,
              });
              return user;
            }),
          ),
      ),
    );
  }

  logout(): void {
    sessionStorage.removeItem(STORAGE_KEY);
    this.session.set(null);
    void this.router.navigateByUrl('/login');
  }

  private store(session: Session): void {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    this.session.set(session);
  }
}

function readSession(): Session | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}
