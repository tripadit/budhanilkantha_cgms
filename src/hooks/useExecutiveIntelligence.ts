import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

export const useExecutiveDashboard = () => {
  return useQuery({
    queryKey: ['executive-dashboard'],
    queryFn: async () => {
      const { data } = await api.get('/executive/dashboard');
      return data;
    },
  });
};

export const useExecutiveHotspots = () => {
  return useQuery({
    queryKey: ['executive-hotspots'],
    queryFn: async () => {
      const { data } = await api.get('/executive/hotspots');
      return data;
    },
  });
};

export const useWardIntelligence = () => {
  return useQuery({
    queryKey: ['executive-wards'],
    queryFn: async () => {
      const { data } = await api.get('/executive/wards');
      return data;
    },
  });
};

export const useDepartmentIntelligence = () => {
  return useQuery({
    queryKey: ['executive-departments'],
    queryFn: async () => {
      const { data } = await api.get('/executive/departments');
      return data;
    },
  });
};

export const useExecutiveAlerts = () => {
  return useQuery({
    queryKey: ['executive-alerts'],
    queryFn: async () => {
      const { data } = await api.get('/executive/alerts');
      return data;
    },
  });
};

export const useGenerateAlerts = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post('/executive/alerts/generate');
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['executive-alerts'] });
    },
  });
};

export const useExecutiveBriefing = () => {
  return useQuery({
    queryKey: ['executive-briefing'],
    queryFn: async () => {
      const { data } = await api.get('/executive/briefing');
      return data;
    },
  });
};
