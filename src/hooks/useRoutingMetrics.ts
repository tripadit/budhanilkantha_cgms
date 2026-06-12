import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export interface MetricsFilters {
  startDate?: string;
  endDate?: string;
}

export function useRoutingSummary(filters?: MetricsFilters) {
  return useQuery({
    queryKey: ['routing-summary', filters],
    queryFn: async () => {
      const { data } = await api.get('/admin/metrics/routing/summary', { params: filters });
      return data;
    },
  });
}

export function useRoutingDepartments(filters?: MetricsFilters) {
  return useQuery({
    queryKey: ['routing-departments', filters],
    queryFn: async () => {
      const { data } = await api.get('/admin/metrics/routing/departments', { params: filters });
      return data;
    },
  });
}

export function useRoutingContextualRules(filters?: MetricsFilters) {
  return useQuery({
    queryKey: ['routing-contextual-rules', filters],
    queryFn: async () => {
      const { data } = await api.get('/admin/metrics/routing/contextual-rules', { params: filters });
      return data;
    },
  });
}

export function useRoutingSpatial(filters?: MetricsFilters) {
  return useQuery({
    queryKey: ['routing-spatial', filters],
    queryFn: async () => {
      const { data } = await api.get('/admin/metrics/routing/spatial', { params: filters });
      return data;
    },
  });
}

export function useRoutingBenchmarkHistory() {
  return useQuery({
    queryKey: ['routing-benchmark-history'],
    queryFn: async () => {
      const { data } = await api.get('/admin/metrics/routing/benchmark-history');
      return data;
    },
  });
}
