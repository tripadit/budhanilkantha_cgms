import { RoutingStatus, UrgencyLevel, Role } from '@/types';

export interface RoutingQueueItem {
  id: string;
  complaintId: string;
  trackingNumber: string;
  citizen: string;
  currentDepartment: string | null;
  currentOfficer: string | null;
  aiDepartment: string | null;
  finalConfidence: number | null;
  aiUrgency: UrgencyLevel | null;
  routingStatus: RoutingStatus;
  createdAt: string;
}

export interface RoutingQueueResponse {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  items: RoutingQueueItem[];
}

export interface RoutingHistoryItem {
  version: number;
  status: RoutingStatus;
  department: string | null;
  officer: string | null;
  actor: string;
  actorRole: Role | undefined;
  comment: string | null;
  confidence: number | null;
  urgency: UrgencyLevel | null;
  timestamp: string;
}

export interface AiInsights {
  aiReasoning: string[];
  aiAlternatives: Array<{
    departmentCode: string;
    confidence: number;
  }>;
  aiConfidence: number;
  systemConfidence: number;
  finalConfidence: number;
  aiPromptVersion: string;
  aiModel: string;
}

export interface RoutingAnalytics {
  totalReviewed: number;
  aiAccuracy: number;
  overrideRate: number;
  avgConfidence: number;
  routingVolumeByStatus: {
    AI_ASSIGNED: number;
    ADMIN_APPROVED: number;
    ADMIN_REASSIGNED: number;
    FAILED_AI: number;
  };
}

export interface RoutingQueueFilters {
  page?: number;
  limit?: number;
  status?: RoutingStatus;
  urgency?: UrgencyLevel;
  departmentId?: string;
  minConfidence?: number;
  maxConfidence?: number;
}
