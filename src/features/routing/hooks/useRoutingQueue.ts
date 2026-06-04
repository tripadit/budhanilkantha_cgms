import { useState, useEffect, useCallback } from 'react';
import { routingApi } from '../api/routing.api';
import { RoutingQueueFilters, RoutingQueueResponse } from '../types/routing.types';
import { toast } from 'sonner';

export function useRoutingQueue(initialFilters: RoutingQueueFilters = {}) {
  const [data, setData] = useState<RoutingQueueResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [filters, setFilters] = useState<RoutingQueueFilters>({
    page: 1,
    limit: 10,
    ...initialFilters,
  });

  const fetchQueue = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await routingApi.getQueue(filters);
      setData(result);
      setError(null);
    } catch (err: any) {
      setError(err);
      toast.error('Failed to fetch routing queue');
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchQueue();
  }, [fetchQueue]);

  return {
    data,
    isLoading,
    error,
    filters,
    setFilters,
    refresh: fetchQueue,
  };
}
