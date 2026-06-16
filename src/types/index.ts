export type Role = 'CITIZEN' | 'ADMIN' | 'OFFICER' | 'DEPARTMENT_HEAD' | 'SUPER_ADMIN' | 'SUPPORT' | 'AUDITOR';

export type ComplaintStatus = 
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'ESCALATED'
  | 'RESOLVED'
  | 'CLOSED'
  | 'REOPENED'
  | 'REJECTED';

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type UrgencyLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type RoutingStatus = 
  | 'PENDING_AI'
  | 'AI_ASSIGNED'
  | 'ADMIN_APPROVED'
  | 'ADMIN_REASSIGNED'
  | 'FAILED_AI';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  mobile: string;
  avatar?: string;
  departmentId?: string;
  ward?: number;
}

export interface Complaint {
  id: string;
  trackingNumber: string;
  title: string;
  description: string;
  category: string;
  status: ComplaintStatus;
  priority: Priority;
  citizenId: string;
  citizenName?: string;
  departmentId?: string;
  officerId?: string;
  wardNumber: number;
  location: string;
  latitude?: number;
  longitude?: number;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  deadline?: string;
  attachments: any[];
  timeline: any[];
}

export interface ActivityLog {
  id: string;
  complaintId: string;
  userId: string;
  userName: string;
  action: string;
  comment?: string;
  timestamp: string;
}

export interface Department {
  id: string;
  name: string;
  headName: string;
  email: string;
  phone: string;
  categories: string[];
}
