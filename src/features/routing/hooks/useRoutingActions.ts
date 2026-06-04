import { useState } from 'react';
import { routingApi } from '../api/routing.api';
import { toast } from 'sonner';

export function useRoutingActions() {
  const [isProcessing, setIsProcessing] = useState(false);

  const approve = async (complaintId: string, comment?: string) => {
    setIsProcessing(true);
    try {
      await routingApi.approve(complaintId, comment);
      toast.success('Routing approved successfully');
      return true;
    } catch (err: any) {
      if (err.response?.status === 409) {
        toast.error('This complaint was already reviewed by another administrator.');
      } else {
        toast.error(err.response?.data?.message || 'Failed to approve routing');
      }
      return false;
    } finally {
      setIsProcessing(false);
    }
  };

  const reassign = async (complaintId: string, data: { targetDepartmentId: string; reason: string; targetOfficerId?: string }) => {
    setIsProcessing(true);
    try {
      await routingApi.reassign(complaintId, data);
      toast.success('Complaint reassigned successfully');
      return true;
    } catch (err: any) {
      if (err.response?.status === 409) {
        toast.error('This complaint was already reviewed by another administrator.');
      } else {
        toast.error(err.response?.data?.message || 'Failed to reassign routing');
      }
      return false;
    } finally {
      setIsProcessing(false);
    }
  };

  return { approve, reassign, isProcessing };
}
