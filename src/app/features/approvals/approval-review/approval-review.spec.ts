import { ServiceRequest } from '../../../core/api/models';
import { changedFields } from './approval-review';

const original: ServiceRequest = {
  id: 'r1',
  category: 'CARD_SERVICE',
  status: 'PENDING_APPROVAL',
  requesterId: 'u1',
  customerReference: 'CUST-1',
  cardLastFour: '1234',
  description: 'Replace the card',
  rejectionReason: null,
  createdAt: '',
  updatedAt: '',
  submittedAt: '',
};

describe('changedFields', () => {
  it('is empty when nothing changed', () => {
    expect(
      changedFields(original, {
        category: 'CARD_SERVICE',
        customerReference: 'CUST-1',
        cardLastFour: '1234',
        description: 'Replace the card',
      }),
    ).toEqual({});
  });

  it('contains only the fields the supervisor changed', () => {
    expect(
      changedFields(original, {
        category: 'CARD_SERVICE',
        customerReference: 'CUST-2',
        cardLastFour: '1234',
        description: 'Replace the card',
      }),
    ).toEqual({ customerReference: 'CUST-2' });
  });

  it('detects a new description and card digits', () => {
    expect(
      changedFields(original, {
        category: 'CARD_SERVICE',
        customerReference: 'CUST-1',
        cardLastFour: '9876',
        description: 'Replace and expedite',
      }),
    ).toEqual({ cardLastFour: '9876', description: 'Replace and expedite' });
  });
});
