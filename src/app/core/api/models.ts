/** Types that mirror the backend's JSON contracts (com.bm.copilot). */

export type Role = 'EMPLOYEE' | 'SUPERVISOR';

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

export interface CurrentUser {
  id: string;
  username: string;
  role: Role;
}

export type RequestCategory =
  'CARD_SERVICE' | 'DIGITAL_BANKING' | 'ACCOUNT_SERVICE' | 'ADDITIONAL_DOCUMENTS';

export type RequestStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'EXECUTED';

export interface Citation {
  documentName: string;
  page: number | null;
  section: string | null;
}

export interface RequestDraft {
  category: RequestCategory | null;
  description: string;
  missingFields: string[];
}

export interface AskResponse {
  answer: string;
  citations: Citation[];
  refused: boolean;
  suggestServiceRequest: boolean;
  requestDraft: RequestDraft | null;
  clarificationQuestion: string | null;
}

export interface ServiceRequest {
  id: string;
  category: RequestCategory;
  status: RequestStatus;
  requesterId: string;
  customerReference: string | null;
  cardLastFour: string | null;
  description: string;
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
  submittedAt: string | null;
}

export interface HistoryEntry {
  changedAt: string;
  changedBy: string;
  field: string;
  oldValue: string | null;
  newValue: string | null;
}

export interface ServiceRequestDetails {
  request: ServiceRequest;
  history: HistoryEntry[];
}

/** Body of POST /api/requests. */
export interface RequestInput {
  category: RequestCategory;
  customerReference: string | null;
  cardLastFour: string | null;
  description: string;
}

/** Body of POST /api/approvals/{id}/edit-and-approve: only the changed fields. */
export type RequestChanges = Partial<RequestInput>;

export type Decision = 'APPROVED' | 'REJECTED' | 'EDITED_AND_APPROVED';

export interface DecisionResponse {
  request: ServiceRequest;
  decision: Decision;
  reason: string | null;
  changes: Record<string, unknown>;
  decidedAt: string;
}

export interface ExecutionResponse {
  requestId: string;
  status: RequestStatus;
  message: string;
  executedBy: string;
  executedAt: string;
}

/** The single error format of the backend. */
export interface ApiError {
  timestamp: string;
  status: number;
  code: string;
  message: string;
  path: string;
  correlationId: string | null;
  violations: { field: string; message: string }[];
}
