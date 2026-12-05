import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/** Only signed-in users. */
export const authGuard: CanActivateFn = () =>
  inject(AuthService).isLoggedIn() ? true : inject(Router).createUrlTree(['/login']);

/** Only supervisors. This is a convenience: the backend enforces the role on every call. */
export const supervisorGuard: CanActivateFn = () =>
  inject(AuthService).isSupervisor() ? true : inject(Router).createUrlTree(['/ask']);

/** The login page is only for signed-out users. */
export const guestGuard: CanActivateFn = () =>
  inject(AuthService).isLoggedIn() ? inject(Router).createUrlTree(['/ask']) : true;
