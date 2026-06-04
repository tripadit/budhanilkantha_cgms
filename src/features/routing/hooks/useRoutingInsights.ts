import { useState, useEffect, useCallback } from 'react';
import { routingApi } from '../api/routing.api';
import { AiInsights } from '../types/routing.types';
import { toast } from 'sonner';

export function useRoutingInsights(complaintId: string) {
  const [insights, setInsights] = useState<AiInsights | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchInsights = useCallback(async () => {
    if (!complaintId) return;
    setIsLoading(true);
    try {
      const result = await routingApi.getInsights(complaintId);
      setInsights(result);
    } catch (err: any) {
      toast.error('Failed to fetch AI insights');
    } finally {
      setIsLoading(false);
    }
  }, [complaintId]);

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);

  return { insights, isLoading, refresh: fetchInsights };
}
