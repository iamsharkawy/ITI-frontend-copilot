import { fieldLabel, formatCitation } from './labels';

describe('labels', () => {
  it('formats a Markdown citation by section', () => {
    expect(
      formatCitation({ documentName: 'lost-card.md', page: null, section: '2.1 Block First' }),
    ).toBe('lost-card.md · 2.1 Block First');
  });

  it('formats a PDF citation by page', () => {
    expect(formatCitation({ documentName: 'fees.pdf', page: 1, section: null })).toBe(
      'fees.pdf · page 1',
    );
  });

  it('keeps unknown field names as they are', () => {
    expect(fieldLabel('customerReference')).toBe('Customer reference');
    expect(fieldLabel('somethingNew')).toBe('somethingNew');
  });
});
