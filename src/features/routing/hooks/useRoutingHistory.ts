import { useState, useEffect, useCallback } from 'react';
import { routingApi } from '../api/routing.api';
import { RoutingHistoryItem } from '../types/routing.types';
import { toast } from 'sonner';

export function useRoutingHistory(complaintId: string) {
  const [history, setHistory] = useState<RoutingHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchHistory = useCallback(async () => {
    if (!complaintId) return;
    setIsLoading(true);
    try {
      const result = await routingApi.getHistory(complaintId);
      setHistory(result);
    } catch (err: any) {
      toast.error('Failed to fetch routing history');
    } finally {
      setIsLoading(false);
    }
  }, [complaintId]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return { history, isLoading, refresh: fetchHistory };
}
