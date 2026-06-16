'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, TrendingUp, AlertTriangle, Clock, Target, CheckCircle2 } from 'lucide-react';
import api from '@/lib/api';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/useAuthStore';

export default function OfficerPerformance() {
  const [metrics, setMetrics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const user = useAuthStore(state => state.user);

  useEffect(() => {
    const fetchPerformanceData = async () => {
      if (!user) return;
      setIsLoading(true);
      try {
        const response = await api.get('/performance/officers');
        // Find current officer's metrics
        const myMetrics = response.data.find((m: any) => m.officerId === user.id);
        setMetrics(myMetrics || {
           assignedCount: 0,
           resolvedCount: 0,
           avgResolutionTimeHours: 0,
           slaComplianceRate: 100,
           overdueCases: 0
        });
      } catch (error: any) {
        toast.error('Failed to fetch performance data');
      } finally {
        setIsLoading(false);
      }
    };
    fetchPerformanceData();
  }, [user]);

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">My Performance</h2>
          <p className="text-muted-foreground">
            Track your efficiency and SLA compliance metrics.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">SLA Compliance Rate</CardTitle>
            <Target className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{metrics?.slaComplianceRate}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              Target: &gt; 95%
            </p>
          </CardContent>
        </Card>

        <Card className="bg-green-50 border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Resolution Time</CardTitle>
            <Clock className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-700">{metrics?.avgResolutionTimeHours}h</div>
            <p className="text-xs text-green-600 mt-1">
              Across all resolved cases
            </p>
          </CardContent>
        </Card>

        <Card className={metrics?.overdueCases > 0 ? "bg-red-50 border-red-200" : "bg-muted/30"}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Cases</CardTitle>
            <AlertTriangle className={`h-4 w-4 ${metrics?.overdueCases > 0 ? 'text-red-600' : 'text-muted-foreground'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${metrics?.overdueCases > 0 ? 'text-red-700' : ''}`}>
              {metrics?.overdueCases}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Currently breaching SLA
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
           <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                 <CheckCircle2 className="h-5 w-5 text-green-500" />
                 Resolution Summary
              </CardTitle>
           </CardHeader>
           <CardContent className="space-y-6">
              <div className="flex justify-between items-center p-4 border rounded-xl">
                 <div className="space-y-1">
                    <p className="text-sm font-medium">Total Assigned</p>
                    <p className="text-2xl font-bold">{metrics?.assignedCount}</p>
                 </div>
                 <div className="space-y-1 text-right">
                    <p className="text-sm font-medium">Total Resolved</p>
                    <p className="text-2xl font-bold text-green-600">{metrics?.resolvedCount}</p>
                 </div>
              </div>
              <div className="space-y-2">
                 <div className="flex justify-between text-sm">
                    <span>Resolution Rate</span>
                    <span className="font-bold">
                       {metrics?.assignedCount > 0 
                         ? Math.round((metrics.resolvedCount / metrics.assignedCount) * 100) 
                         : 0}%
                    </span>
                 </div>
                 <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full" 
                      style={{ width: `${metrics?.assignedCount > 0 ? (metrics.resolvedCount / metrics.assignedCount) * 100 : 0}%` }}
                    />
                 </div>
              </div>
           </CardContent>
        </Card>
      </div>
    </div>
  );
}
