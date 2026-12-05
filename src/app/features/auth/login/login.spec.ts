import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Login } from './login';

describe('Login', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  async function signInAs(account: 'Employee' | 'Supervisor') {
    const fixture = TestBed.createComponent(Login);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    Array.from(element.querySelectorAll('button'))
      .find((b) => b.textContent?.trim() === account)!
      .click();
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    return { fixture, element };
  }

  it('sends a supervisor to the approval queue', async () => {
    const navigate = jest.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    await signInAs('Supervisor');
    const login = http.expectOne('/api/auth/login');
    expect(login.request.body).toEqual({ username: 'supervisor1', password: 'Supervisor#123' });
    login.flush({ accessToken: 't', tokenType: 'Bearer', expiresIn: 3600 });
    http.expectOne('/api/auth/me').flush({ id: 's1', username: 'supervisor1', role: 'SUPERVISOR' });
    expect(navigate).toHaveBeenCalledWith('/approvals');
  });

  it('shows a clear message for wrong credentials', async () => {
    const { fixture, element } = await signInAs('Employee');
    http
      .expectOne('/api/auth/login')
      .flush({ message: 'Authentication failed' }, { status: 401, statusText: 'Unauthorized' });
    await fixture.whenStable();
    expect(element.querySelector('[role="alert"]')!.textContent).toContain(
      'Incorrect username or password',
    );
  });

  it('does not call the backend when the form is empty', async () => {
    const fixture = TestBed.createComponent(Login);
    await fixture.whenStable();
    (fixture.nativeElement as HTMLElement)
      .querySelector('form')!
      .dispatchEvent(new Event('submit'));
    http.expectNone('/api/auth/login');
  });
});
