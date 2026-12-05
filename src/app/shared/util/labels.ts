import { Citation, RequestCategory, RequestStatus } from '../../core/api/models';

export const CATEGORY_LABELS: Record<RequestCategory, string> = {
  CARD_SERVICE: 'Card service',
  DIGITAL_BANKING: 'Digital banking',
  ACCOUNT_SERVICE: 'Account service',
  ADDITIONAL_DOCUMENTS: 'Additional documents',
};

export const CATEGORY_OPTIONS = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
  value: value as RequestCategory,
  label,
}));

export const STATUS_LABELS: Record<RequestStatus, string> = {
  DRAFT: 'Draft',
  PENDING_APPROVAL: 'Pending approval',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  EXECUTED: 'Executed',
};

const FIELD_LABELS: Record<string, string> = {
  status: 'Status',
  category: 'Category',
  customerReference: 'Customer reference',
  cardLastFour: 'Card last four digits',
  description: 'Description',
  question: 'Question',
  reason: 'Reason',
};

export function fieldLabel(field: string): string {
  return FIELD_LABELS[field] ?? field;
}

/** "02-lost-stolen-card-procedure.md · 2.1 Block First" or "fees.pdf · page 3". */
export function formatCitation(citation: Citation): string {
  const where = citation.page != null ? `page ${citation.page}` : citation.section;
  return where ? `${citation.documentName} · ${where}` : citation.documentName;
}
