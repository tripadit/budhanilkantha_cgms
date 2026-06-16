'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BrainCircuit, Loader2, ListChecks, Target, ArrowRight, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import api from '@/lib/api';

export function IntelligenceCard({ complaintId }: { complaintId: string }) {
  const queryClient = useQueryClient();

  const { data: intelligence, isLoading } = useQuery({
    queryKey: ['intelligence', complaintId],
    queryFn: async () => {
      const res = await api.get(`/ai-copilot/intelligence/${complaintId}`);
      return res.data;
    },
    enabled: !!complaintId,
    retry: false,
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post(`/ai-copilot/intelligence/${complaintId}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['intelligence', complaintId] });
    },
  });

  if (isLoading) return <div className="p-4 border rounded-lg animate-pulse bg-muted" />;

  if (!intelligence && !generateMutation.isPending) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center p-6 space-y-4">
          <BrainCircuit className="w-8 h-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No AI intelligence generated yet.</p>
          <Button onClick={() => generateMutation.mutate()} size="sm" disabled={generateMutation.isPending}>
            {generateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Generate Intelligence
          </Button>
        </CardContent>
      </Card>
    );
  }

  const data = intelligence || generateMutation.data;

  return (
    <Card className="border-primary/20 shadow-md">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <BrainCircuit className="w-4 h-4 text-primary" />
          AI Intelligence Report
          {generateMutation.isPending && <Loader2 className="w-3 h-3 animate-spin ml-auto" />}
          {data?.estimatedComplexity && (
            <Badge variant={data.estimatedComplexity === 'HIGH' ? 'destructive' : 'secondary'} className="ml-auto">
              {data.estimatedComplexity} Complexity
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1">
          <p className="text-[10px] font-bold uppercase text-muted-foreground">Executive Summary</p>
          <p className="text-sm leading-relaxed">{data?.executiveSummary}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> Root Cause
            </p>
            <p className="text-xs">{data?.rootCause}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1">
              <ArrowRight className="w-3 h-3" /> Next Action
            </p>
            <p className="text-xs font-medium text-primary">{data?.suggestedNextAction}</p>
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1">
            <Target className="w-3 h-3" /> Suggested Resolution Path
          </p>
          <p className="text-xs">{data?.suggestedResolutionPath}</p>
        </div>

        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1">
            <ListChecks className="w-3 h-3" /> Evidence Checklist
          </p>
          <div className="flex flex-wrap gap-1">
            {data?.requiredEvidenceChecklist?.map((item: string, i: number) => (
              <Badge key={i} variant="outline" className="text-[10px] font-normal">
                {item}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
