import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';

describe('authInterceptor', () => {
  const auth = { token: jest.fn<string | null, []>(), logout: jest.fn() };
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    auth.token.mockReset();
    auth.logout.mockReset();
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: auth },
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controller.verify());

  it('adds the bearer token to API calls', () => {
    auth.token.mockReturnValue('abc');
    http.get('/api/requests/mine').subscribe();
    expect(controller.expectOne('/api/requests/mine').request.headers.get('Authorization')).toBe(
      'Bearer abc',
    );
  });

  it('sends no token when signed out', () => {
    auth.token.mockReturnValue(null);
    http.get('/api/requests/mine').subscribe();
    expect(controller.expectOne('/api/requests/mine').request.headers.has('Authorization')).toBe(
      false,
    );
  });

  it('does not send the token outside the API', () => {
    auth.token.mockReturnValue('abc');
    http.get('/assets/logo.svg').subscribe();
    expect(controller.expectOne('/assets/logo.svg').request.headers.has('Authorization')).toBe(
      false,
    );
  });

  it('signs out when an API call returns 401', () => {
    auth.token.mockReturnValue('abc');
    http.get('/api/requests/mine').subscribe({ error: () => undefined });
    controller
      .expectOne('/api/requests/mine')
      .flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(auth.logout).toHaveBeenCalled();
  });

  it('does not sign out when the login itself fails', () => {
    auth.token.mockReturnValue(null);
    http.post('/api/auth/login', {}).subscribe({ error: () => undefined });
    controller
      .expectOne('/api/auth/login')
      .flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(auth.logout).not.toHaveBeenCalled();
  });
});
