import { format } from 'date-fns';
import { 
  CheckCircle2, 
  ArrowRightLeft, 
  BrainCircuit, 
  AlertCircle,
  User,
  Building2,
  Clock,
  MessageSquare
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useRoutingHistory } from '../hooks/useRoutingHistory';
import { RoutingStatusBadge } from './RoutingStatusBadge';

interface RoutingTimelineProps {
  complaintId: string;
}

export function RoutingTimeline({ complaintId }: RoutingTimelineProps) {
  const { history, isLoading } = useRoutingHistory(complaintId);

  if (isLoading) return <div className="h-48 flex items-center justify-center border rounded-lg animate-pulse bg-muted/20">Loading History...</div>;
  if (history.length === 0) return null;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'AI_ASSIGNED': return <BrainCircuit className="h-4 w-4 text-blue-500" />;
      case 'ADMIN_APPROVED': return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'ADMIN_REASSIGNED': return <ArrowRightLeft className="h-4 w-4 text-orange-500" />;
      case 'FAILED_AI': return <AlertCircle className="h-4 w-4 text-destructive" />;
      default: return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <Card className="border-primary/10 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-bold flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" />
          Routing Ledger History
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {history.map((item, index) => (
            <div key={index} className="relative pl-8 border-l-2 border-primary/10 pb-6 last:pb-0">
              <div className="absolute left-[-11px] top-0 w-5 h-5 rounded-full bg-background border-2 border-primary/20 flex items-center justify-center">
                {getStatusIcon(item.status)}
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-tight">Version {item.version}</span>
                    <RoutingStatusBadge status={item.status} />
                  </div>
                  <span className="text-[10px] font-medium text-muted-foreground">{format(new Date(item.timestamp), 'MMM dd, HH:mm')}</span>
                </div>

                <div className="grid grid-cols-2 gap-4 bg-muted/30 p-3 rounded-lg border border-primary/5">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1">
                      <Building2 className="h-2.5 w-2.5" /> Department
                    </p>
                    <p className="text-xs font-medium">{item.department || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1">
                      <User className="h-2.5 w-2.5" /> Assigned To
                    </p>
                    <p className="text-xs font-medium">{item.officer || 'Unassigned'}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-1 px-1">
                   <p className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1">
                    <MessageSquare className="h-2.5 w-2.5" /> Actor / Comment
                  </p>
                  <p className="text-xs text-muted-foreground italic">
                    <span className="font-bold text-primary not-italic mr-1">{item.actor}:</span>
                    {item.comment || 'No comment provided.'}
                  </p>
                </div>
                
                {item.confidence && (
                  <div className="pt-1 flex items-center gap-2">
                    <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary/40" style={{ width: `${item.confidence}%` }} />
                    </div>
                    <span className="text-[10px] font-bold text-muted-foreground">{item.confidence}% AI Confidence</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
