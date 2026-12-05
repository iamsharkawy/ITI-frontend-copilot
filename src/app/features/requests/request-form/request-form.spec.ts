import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { DraftHandoff } from '../../../shared/util/draft-handoff';
import { RequestForm, requestForm, toRequestInput } from './request-form';

describe('request form rules', () => {
  it('requires the card digits for a card request only', () => {
    const form = requestForm();
    form.setValue({
      category: 'CARD_SERVICE',
      customerReference: '',
      cardLastFour: '',
      description: 'x',
    });
    expect(form.hasError('cardDigitsRequired')).toBe(true);

    form.patchValue({ category: 'DIGITAL_BANKING' });
    expect(form.valid).toBe(true);
  });

  it('rejects card digits that are not exactly four numbers', () => {
    const form = requestForm();
    form.setValue({
      category: 'CARD_SERVICE',
      customerReference: '',
      cardLastFour: '12a4',
      description: 'x',
    });
    expect(form.controls.cardLastFour.invalid).toBe(true);
  });

  it('does not send card digits for other categories', () => {
    expect(
      toRequestInput({
        category: 'ACCOUNT_SERVICE',
        customerReference: ' C-1 ',
        cardLastFour: '1234',
        description: ' d ',
      }),
    ).toEqual({
      category: 'ACCOUNT_SERVICE',
      customerReference: 'C-1',
      cardLastFour: null,
      description: 'd',
    });
  });
});

describe('RequestForm', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('is prefilled from the copilot draft', async () => {
    TestBed.inject(DraftHandoff).set({
      category: 'CARD_SERVICE',
      description: 'Replace card',
      missingFields: ['customerReference'],
    });
    const fixture = TestBed.createComponent(RequestForm);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    expect((element.querySelector('#description') as HTMLTextAreaElement).value).toBe(
      'Replace card',
    );
    expect(element.querySelector('#cardLastFour')).not.toBeNull();
    expect(element.textContent).toContain('Still needed');
  });

  it('creates and submits the request, then opens it', async () => {
    const navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    TestBed.inject(DraftHandoff).set({
      category: 'DIGITAL_BANKING',
      description: 'Reset app login',
      missingFields: [],
    });
    const fixture = TestBed.createComponent(RequestForm);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const reference = element.querySelector('#customerReference') as HTMLInputElement;
    reference.value = 'CUST-1001';
    reference.dispatchEvent(new Event('input'));
    element.querySelector('form')!.dispatchEvent(new Event('submit'));

    const create = http.expectOne('/api/requests');
    expect(create.request.body).toEqual({
      category: 'DIGITAL_BANKING',
      customerReference: 'CUST-1001',
      cardLastFour: null,
      description: 'Reset app login',
    });
    create.flush({ id: 'r1' });
    http.expectOne('/api/requests/r1/submit').flush({ id: 'r1' });

    expect(navigate).toHaveBeenCalledWith(['/requests', 'r1']);
  });

  it('asks for the customer reference before sending for approval', async () => {
    TestBed.inject(DraftHandoff).set({
      category: 'DIGITAL_BANKING',
      description: 'Reset app login',
      missingFields: [],
    });
    const fixture = TestBed.createComponent(RequestForm);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    http.expectNone('/api/requests');
    expect(element.querySelector('[role="alert"]')!.textContent).toContain('customer reference');
  });
});
