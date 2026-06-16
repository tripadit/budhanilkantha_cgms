'use client';

import { useExecutiveAlerts, useGenerateAlerts, useExecutiveBriefing } from '@/hooks/useExecutiveIntelligence';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Bell, AlertOctagon, Info, FileText, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function ExecutiveAlertsPage() {
  const { data: alerts, isLoading: isLoadingAlerts } = useExecutiveAlerts();
  const { data: briefing, isLoading: isLoadingBriefing } = useExecutiveBriefing();
  const { mutate: generateAlerts, isPending: isGenerating } = useGenerateAlerts();

  if (isLoadingAlerts || isLoadingBriefing) {
    return (
      <div className="flex h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const getAlertIcon = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return <AlertOctagon className="h-5 w-5 text-destructive" />;
      case 'HIGH': return <AlertOctagon className="h-5 w-5 text-orange-500" />;
      case 'MEDIUM': return <Bell className="h-5 w-5 text-amber-500" />;
      default: return <Info className="h-5 w-5 text-blue-500" />;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Executive Alerts & Briefings</h2>
          <p className="text-muted-foreground">
            System-generated anomalies and weekly intelligence summaries.
          </p>
        </div>
        <Button onClick={() => generateAlerts()} disabled={isGenerating}>
          {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <AlertOctagon className="mr-2 h-4 w-4" />}
          Run Detection Engine
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Active System Alerts
            </CardTitle>
            <CardDescription>Detected thresholds and anomalies</CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            <ScrollArea className="h-[400px] pr-4">
              <div className="space-y-4">
                {alerts?.map((alert: any) => (
                  <div key={alert.id} className="flex items-start gap-4 p-4 border rounded-lg">
                    <div className="mt-1">{getAlertIcon(alert.severity)}</div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-sm">{alert.title}</p>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(alert.createdAt), 'MMM d, HH:mm')}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{alert.message}</p>
                      <div className="pt-2">
                         <Badge variant="outline" className="text-[10px]">{alert.type}</Badge>
                      </div>
                    </div>
                  </div>
                ))}
                {alerts?.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground flex flex-col items-center">
                    <CheckCircle2 className="h-8 w-8 text-green-500 mb-2" />
                    No active alerts. Operations normal.
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <Card className="flex flex-col bg-slate-50 dark:bg-slate-900">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Latest Executive Briefing
            </CardTitle>
            <CardDescription>Auto-generated summary of municipal metrics</CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-semibold mb-2">Executive Summary</h4>
                <p className="text-sm text-muted-foreground">{briefing?.executiveSummary}</p>
              </div>

              <div>
                <h4 className="text-sm font-semibold mb-2">Top Operational Risks</h4>
                <ul className="space-y-2">
                  {briefing?.topRisks.map((risk: any, i: number) => (
                    <li key={i} className="flex items-center justify-between text-sm p-2 bg-white dark:bg-slate-800 rounded border">
                      <span>{risk.issue}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">{risk.trend}</span>
                        <Badge variant="destructive" className="text-[10px]">{risk.risk}</Badge>
                      </div>
                    </li>
                  ))}
                  {briefing?.topRisks.length === 0 && (
                    <li className="text-sm text-muted-foreground">No significant risks detected this period.</li>
                  )}
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-semibold mb-2">Performance Highlights</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-white dark:bg-slate-800 rounded border">
                    <p className="text-xs text-muted-foreground uppercase">Top Department</p>
                    <p className="font-medium">{briefing?.performance.bestDepartment || 'N/A'}</p>
                  </div>
                  <div className="p-3 bg-white dark:bg-slate-800 rounded border">
                    <p className="text-xs text-muted-foreground uppercase">Needs Review</p>
                    <p className="font-medium text-destructive">{briefing?.performance.worstDepartment || 'N/A'}</p>
                  </div>
                </div>
              </div>
              
              <div className="text-xs text-muted-foreground text-right pt-4">
                Generated: {briefing?.timestamp ? format(new Date(briefing.timestamp), 'PPp') : 'N/A'}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
