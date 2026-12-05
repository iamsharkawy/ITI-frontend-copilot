import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../core/auth/auth.service';
import { errorMessage } from '../../../core/http/error-message';

/** Synthetic demo accounts seeded by the backend for local evaluation. */
const DEMO_ACCOUNTS = {
  employee: { username: 'employee1', password: 'Employee#123' },
  supervisor: { username: 'supervisor1', password: 'Supervisor#123' },
} as const;

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly form = new FormGroup({
    username: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected useDemo(account: keyof typeof DEMO_ACCOUNTS): void {
    this.form.setValue({ ...DEMO_ACCOUNTS[account] });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { username, password } = this.form.getRawValue();
    this.loading.set(true);
    this.error.set(null);
    this.auth
      .login(username, password)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (user) =>
          void this.router.navigateByUrl(user.role === 'SUPERVISOR' ? '/approvals' : '/ask'),
        error: (err: unknown) =>
          this.error.set(
            err instanceof HttpErrorResponse && err.status === 401
              ? 'Incorrect username or password.'
              : errorMessage(err),
          ),
      });
  }
}
