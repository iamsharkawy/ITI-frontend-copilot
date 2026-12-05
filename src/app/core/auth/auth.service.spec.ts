import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function logIn(expiresIn = 3600): void {
    service.login('employee1', 'secret').subscribe();
    http
      .expectOne('/api/auth/login')
      .flush({ accessToken: 'token-1', tokenType: 'Bearer', expiresIn });
    const me = http.expectOne('/api/auth/me');
    expect(me.request.headers.get('Authorization')).toBe('Bearer token-1');
    me.flush({ id: 'u1', username: 'employee1', role: 'EMPLOYEE' });
  }

  it('starts signed out', () => {
    expect(service.isLoggedIn()).toBe(false);
    expect(service.user()).toBeNull();
  });

  it('stores the token and the user after login', () => {
    logIn();
    expect(service.isLoggedIn()).toBe(true);
    expect(service.token()).toBe('token-1');
    expect(service.user()?.username).toBe('employee1');
    expect(service.isSupervisor()).toBe(false);
    expect(sessionStorage.getItem('copilot.session')).toContain('token-1');
  });

  it('treats an expired token as signed out', () => {
    logIn(-1);
    expect(service.token()).toBeNull();
    expect(service.isLoggedIn()).toBe(false);
  });

  it('clears the session and goes to the login page on logout', () => {
    const navigate = jest.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    logIn();
    service.logout();
    expect(service.isLoggedIn()).toBe(false);
    expect(sessionStorage.getItem('copilot.session')).toBeNull();
    expect(navigate).toHaveBeenCalledWith('/login');
  });
});
