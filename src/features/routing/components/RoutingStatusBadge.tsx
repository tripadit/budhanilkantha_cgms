import { Badge } from '@/components/ui/badge';
import { RoutingStatus } from '@/types';

interface RoutingStatusBadgeProps {
  status: RoutingStatus;
}

export function RoutingStatusBadge({ status }: RoutingStatusBadgeProps) {
  const config: Record<RoutingStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" | "success" }> = {
    PENDING_AI: { label: 'Pending AI', variant: 'outline' },
    AI_ASSIGNED: { label: 'AI Assigned', variant: 'secondary' },
    ADMIN_APPROVED: { label: 'Admin Approved', variant: 'success' },
    ADMIN_REASSIGNED: { label: 'Admin Reassigned', variant: 'default' },
    FAILED_AI: { label: 'AI Failed', variant: 'destructive' },
  };

  const { label, variant } = config[status];

  return (
    <Badge variant={variant as any}>
      {label}
    </Badge>
  );
}
