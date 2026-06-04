import api from '@/lib/api';
import { 
  RoutingQueueFilters, 
  RoutingQueueResponse, 
  RoutingHistoryItem, 
  AiInsights, 
  RoutingAnalytics 
} from '../types/routing.types';

export const routingApi = {
  getQueue: async (filters: RoutingQueueFilters): Promise<RoutingQueueResponse> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, value.toString());
      }
    });
    const response = await api.get(`/admin/routing/queue?${params.toString()}`);
    return response.data;
  },

  getHistory: async (complaintId: string): Promise<RoutingHistoryItem[]> => {
    const response = await api.get(`/admin/routing/${complaintId}/history`);
    return response.data;
  },

  getInsights: async (complaintId: string): Promise<AiInsights> => {
    const response = await api.get(`/admin/routing/${complaintId}/insights`);
    return response.data;
  },

  approve: async (complaintId: string, comment?: string) => {
    const response = await api.post(`/admin/routing/${complaintId}/approve`, { comment });
    return response.data;
  },

  reassign: async (complaintId: string, data: { targetDepartmentId: string; reason: string; targetOfficerId?: string }) => {
    const response = await api.post(`/admin/routing/${complaintId}/reassign`, data);
    return response.data;
  },

  getAnalytics: async (): Promise<RoutingAnalytics> => {
    const response = await api.get('/admin/routing/analytics');
    return response.data;
  },
};
