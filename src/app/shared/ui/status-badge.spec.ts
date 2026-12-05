import { TestBed } from '@angular/core/testing';
import { StatusBadge } from './status-badge';

describe('StatusBadge', () => {
  it('shows a readable label for the status', async () => {
    const fixture = TestBed.createComponent(StatusBadge);
    fixture.componentRef.setInput('status', 'PENDING_APPROVAL');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent.trim()).toBe('Pending approval');
  });
});
