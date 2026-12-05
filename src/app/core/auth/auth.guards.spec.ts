import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { authGuard, guestGuard, supervisorGuard } from './auth.guards';
import { AuthService } from './auth.service';

describe('route guards', () => {
  const auth = { isLoggedIn: jest.fn<boolean, []>(), isSupervisor: jest.fn<boolean, []>() };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    });
  });

  const run = (guard: typeof authGuard) =>
    TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
  const url = (result: unknown) => TestBed.inject(Router).serializeUrl(result as UrlTree);

  it('authGuard lets signed-in users through and sends others to login', () => {
    auth.isLoggedIn.mockReturnValue(true);
    expect(run(authGuard)).toBe(true);
    auth.isLoggedIn.mockReturnValue(false);
    expect(url(run(authGuard))).toBe('/login');
  });

  it('supervisorGuard sends employees to the ask page', () => {
    auth.isSupervisor.mockReturnValue(true);
    expect(run(supervisorGuard)).toBe(true);
    auth.isSupervisor.mockReturnValue(false);
    expect(url(run(supervisorGuard))).toBe('/ask');
  });

  it('guestGuard keeps signed-in users away from the login page', () => {
    auth.isLoggedIn.mockReturnValue(true);
    expect(url(run(guestGuard))).toBe('/ask');
    auth.isLoggedIn.mockReturnValue(false);
    expect(run(guestGuard)).toBe(true);
  });
});
