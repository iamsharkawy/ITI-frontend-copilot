import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AskResponse } from '../../../core/api/models';
import { DraftHandoff } from '../../../shared/util/draft-handoff';
import { Ask } from './ask';

describe('Ask', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  async function askAndAnswer(response: AskResponse) {
    const fixture = TestBed.createComponent(Ask);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const textarea = element.querySelector('textarea')!;
    textarea.value = 'What if a card is lost?';
    textarea.dispatchEvent(new Event('input'));
    element.querySelector('form')!.dispatchEvent(new Event('submit'));

    const request = http.expectOne('/api/copilot/ask');
    expect(request.request.body).toEqual({ question: 'What if a card is lost?' });
    request.flush(response);
    await fixture.whenStable();
    return element;
  }

  it('shows the answer with its sources', async () => {
    const element = await askAndAnswer({
      answer: 'Block the card immediately.',
      citations: [
        {
          documentName: '02-lost-stolen-card-procedure.md',
          page: null,
          section: '2.1 Block First',
        },
      ],
      refused: false,
      suggestServiceRequest: false,
      requestDraft: null,
      clarificationQuestion: null,
    });
    expect(element.querySelector('[data-testid="answer"]')!.textContent).toContain(
      'Block the card immediately.',
    );
    expect(element.querySelector('[data-testid="citation"]')!.textContent).toContain(
      '2.1 Block First',
    );
  });

  it('marks a refusal as not in the documents', async () => {
    const element = await askAndAnswer({
      answer:
        'I could not find enough information in the approved documents to answer this question.',
      citations: [],
      refused: true,
      suggestServiceRequest: false,
      requestDraft: null,
      clarificationQuestion: null,
    });
    expect(element.textContent).toContain('Not in the documents');
    expect(element.querySelector('[data-testid="citation"]')).toBeNull();
  });

  it('hands the suggested draft to the request form', async () => {
    const navigate = jest.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const draft = {
      category: 'CARD_SERVICE' as const,
      description: 'Replace a lost card',
      missingFields: ['cardLastFour'],
    };
    const element = await askAndAnswer({
      answer: 'Block the card, then raise a replacement request.',
      citations: [{ documentName: 'lost.md', page: null, section: '4' }],
      refused: false,
      suggestServiceRequest: true,
      requestDraft: draft,
      clarificationQuestion: null,
    });

    const button = Array.from(element.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Prepare request'),
    )!;
    button.click();

    expect(navigate).toHaveBeenCalledWith('/requests/new');
    expect(TestBed.inject(DraftHandoff).take()).toEqual(draft);
  });

  it('shows an error when the call fails', async () => {
    const fixture = TestBed.createComponent(Ask);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    (element.querySelectorAll('button')[0] as HTMLButtonElement).click();
    http
      .expectOne('/api/copilot/ask')
      .flush({ message: 'Too many questions' }, { status: 429, statusText: 'Too Many Requests' });
    await fixture.whenStable();
    expect(element.querySelector('[role="alert"]')!.textContent).toContain('Too many questions');
  });
});
