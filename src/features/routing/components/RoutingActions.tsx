import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  CheckCircle2, 
  ArrowRightLeft, 
  BrainCircuit, 
  AlertCircle,
  TrendingUp,
  MessageSquare,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useRoutingActions } from '../hooks/useRoutingActions';
import { useRoutingInsights } from '../hooks/useRoutingInsights';
import api from '@/lib/api';

interface RoutingActionsProps {
  complaintId: string;
  onActionComplete: () => void;
  currentStatus: string;
}

export function RoutingActions({ complaintId, onActionComplete, currentStatus }: RoutingActionsProps) {
  const { approve, reassign, isProcessing } = useRoutingActions();
  const { insights } = useRoutingInsights(complaintId);
  
  const [isApproveOpen, setIsApproveOpen] = useState(false);
  const [isReassignOpen, setIsReassignOpen] = useState(false);
  
  const [comment, setComment] = useState('');
  const [targetDeptId, setTargetDeptId] = useState('');
  const [departments, setDepartments] = useState<any[]>([]);
  const [isInsightsExpanded, setIsInsightsExpanded] = useState(false);

  useEffect(() => {
    if (isReassignOpen) {
      const fetchDepts = async () => {
        try {
          const res = await api.get('/departments');
          setDepartments(res.data);
        } catch (e) {}
      };
      fetchDepts();
    }
  }, [isReassignOpen]);

  const handleApprove = async () => {
    const success = await approve(complaintId, comment);
    if (success) {
      setIsApproveOpen(false);
      onActionComplete();
    }
  };

  const handleReassign = async () => {
    const success = await reassign(complaintId, {
      targetDepartmentId: targetDeptId,
      reason: comment
    });
    if (success) {
      setIsReassignOpen(false);
      onActionComplete();
    }
  };

  const canAction = currentStatus === 'AI_ASSIGNED' || currentStatus === 'FAILED_AI';

  if (!canAction) return null;

  return (
    <div className="space-y-4">
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <BrainCircuit className="h-4 w-4 text-primary" />
            Governance Control
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Button 
              className="flex-1" 
              onClick={() => setIsApproveOpen(true)}
              disabled={isProcessing || currentStatus === 'FAILED_AI'}
            >
              <CheckCircle2 className="h-4 w-4 mr-2" /> Approve AI
            </Button>
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={() => setIsReassignOpen(true)}
              disabled={isProcessing}
            >
              <ArrowRightLeft className="h-4 w-4 mr-2" /> Reassign
            </Button>
          </div>

          <div className="pt-2 border-t border-primary/10">
            <button 
              onClick={() => setIsInsightsExpanded(!isInsightsExpanded)}
              className="w-full flex items-center justify-between text-xs font-bold text-primary uppercase hover:opacity-80 transition-opacity"
            >
              <span>View AI Reasoning</span>
              {isInsightsExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
            
            {isInsightsExpanded && insights && (
              <div className="mt-3 space-y-3 animate-in fade-in slide-in-from-top-1 duration-200">
                <div className="space-y-1">
                  {insights.aiReasoning.map((r, i) => (
                    <div key={i} className="flex gap-2 text-xs text-muted-foreground">
                      <span className="text-primary mt-0.5">•</span>
                      <span>{r}</span>
                    </div>
                  ))}
                </div>
                
                {insights.aiAlternatives.length > 0 && (
                  <div className="space-y-1 pt-2">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase">Alternatives</p>
                    {insights.aiAlternatives.map((alt, i) => (
                      <div key={i} className="flex items-center justify-between text-xs">
                        <span className="font-medium text-muted-foreground">{alt.departmentCode}</span>
                        <span className="text-muted-foreground italic">{alt.confidence}% confidence</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Approve Dialog */}
      <Dialog open={isApproveOpen} onOpenChange={setIsApproveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve AI Routing</DialogTitle>
            <DialogDescription>
              This will confirm the AI's suggested department and officer.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Comment (Optional)</label>
              <Textarea 
                placeholder="Add any notes regarding this approval..." 
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsApproveOpen(false)}>Cancel</Button>
            <Button onClick={handleApprove} disabled={isProcessing}>Confirm Approval</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reassign Dialog */}
      <Dialog open={isReassignOpen} onOpenChange={setIsReassignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Override AI Routing</DialogTitle>
            <DialogDescription>
              Select a different department. AI suggests {insights?.aiReasoning[0]?.split(' ').slice(-1)[0] || 'another'}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Target Department</label>
              <Select onValueChange={setTargetDeptId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Reason for Override</label>
              <Textarea 
                placeholder="Required: Explain why the AI suggestion was incorrect..." 
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReassignOpen(false)}>Cancel</Button>
            <Button onClick={handleReassign} disabled={isProcessing || !targetDeptId || !comment}>Confirm Reassignment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
