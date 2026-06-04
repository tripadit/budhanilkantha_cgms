'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  CheckCircle2, 
  AlertTriangle, 
  BrainCircuit, 
  TrendingUp, 
  Loader2,
  PieChart as PieIcon,
  BarChart3
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import { routingApi } from '../api/routing.api';
import { RoutingAnalytics } from '../types/routing.types';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];

export function RoutingAnalyticsWidgets() {
  const [analytics, setAnalytics] = useState<RoutingAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const data = await routingApi.getAnalytics();
        setAnalytics(data);
      } catch (e) {
        console.error('Failed to fetch routing analytics', e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="h-12 bg-muted/50" />
            <CardContent className="h-20 bg-muted/20" />
          </Card>
        ))}
      </div>
    );
  }

  if (!analytics) return null;

  const statusData = [
    { name: 'AI Assigned', value: analytics.routingVolumeByStatus.AI_ASSIGNED },
    { name: 'Approved', value: analytics.routingVolumeByStatus.ADMIN_APPROVED },
    { name: 'Reassigned', value: analytics.routingVolumeByStatus.ADMIN_REASSIGNED },
    { name: 'AI Failed', value: analytics.routingVolumeByStatus.FAILED_AI },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-emerald-100 bg-emerald-50/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold uppercase text-emerald-700">AI Accuracy</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-emerald-900">{analytics.aiAccuracy.toFixed(1)}%</div>
            <p className="text-[10px] text-emerald-600 font-medium mt-1">Approval vs. Reassignment</p>
          </CardContent>
        </Card>

        <Card className="border-blue-100 bg-blue-50/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold uppercase text-blue-700">Avg Confidence</CardTitle>
            <BrainCircuit className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-blue-900">{analytics.avgConfidence.toFixed(1)}%</div>
            <p className="text-[10px] text-blue-600 font-medium mt-1">System-wide AI certainty</p>
          </CardContent>
        </Card>

        <Card className="border-amber-100 bg-amber-50/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold uppercase text-amber-700">Override Rate</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-amber-900">{analytics.overrideRate.toFixed(1)}%</div>
            <p className="text-[10px] text-amber-600 font-medium mt-1">Manual department shifts</p>
          </CardContent>
        </Card>

        <Card className="border-purple-100 bg-purple-50/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold uppercase text-purple-700">Verification</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-purple-900">{analytics.totalReviewed}</div>
            <p className="text-[10px] text-purple-600 font-medium mt-1">Human-verified complaints</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-7">
        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <PieIcon className="h-4 w-4 text-primary" />
              Routing Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {statusData.map((item, index) => (
                <div key={item.name} className="flex items-center gap-2 text-[10px] font-bold uppercase">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span>{item.name}: {item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-4">
           <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-primary" />
              AI Performance Metric
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[250px] flex items-center justify-center">
             <div className="text-center space-y-2">
               <div className="relative inline-flex items-center justify-center">
                 <svg className="w-32 h-32 transform -rotate-90">
                   <circle
                     className="text-muted stroke-current"
                     strokeWidth="8"
                     stroke="currentColor"
                     fill="transparent"
                     r="58"
                     cx="64"
                     cy="64"
                   />
                   <circle
                     className="text-primary stroke-current"
                     strokeWidth="8"
                     strokeDasharray={364.4}
                     strokeDashoffset={364.4 - (364.4 * analytics.aiAccuracy) / 100}
                     strokeLinecap="round"
                     stroke="currentColor"
                     fill="transparent"
                     r="58"
                     cx="64"
                     cy="64"
                   />
                 </svg>
                 <span className="absolute text-2xl font-black">{analytics.aiAccuracy.toFixed(0)}%</span>
               </div>
               <p className="text-xs font-bold text-muted-foreground uppercase">Overall AI Trust Score</p>
               <p className="text-[10px] text-muted-foreground italic px-8">
                 Trust score is calculated based on how often administrators approve AI suggestions without modification.
               </p>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
