'use client';

import { useExecutiveDashboard } from '@/hooks/useExecutiveIntelligence';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar 
} from 'recharts';
import { 
  Loader2, Activity, BrainCircuit, Clock, AlertCircle, TrendingUp, Users, CheckCircle2 
} from 'lucide-react';
import { format } from 'date-fns';

export default function ExecutiveDashboard() {
  const { data: dashboard, isLoading } = useExecutiveDashboard();

  if (isLoading) {
    return (
      <div className="flex h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const { widgets, trends } = dashboard || {};

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Executive Command Center</h2>
        <p className="text-muted-foreground">
          High-level municipal intelligence and service oversight.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Open</CardTitle>
            <Activity className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{widgets?.totalOpen || 0}</div>
            <p className="text-xs text-muted-foreground">Active complaints</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">30D Volume</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{widgets?.monthlyComplaints || 0}</div>
            <p className="text-xs text-muted-foreground">New submissions</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">SLA Compliance</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{widgets?.slaCompliance || 0}%</div>
            <p className="text-xs text-muted-foreground">Within target time</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Escalated</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{widgets?.escalatedCases || 0}</div>
            <p className="text-xs text-muted-foreground">Urgent intervention</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Satisfaction</CardTitle>
            <Users className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{widgets?.citizenSatisfaction || 0}/5</div>
            <p className="text-xs text-muted-foreground">Citizen feedback avg</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Res Time</CardTitle>
            <Clock className="h-4 w-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{widgets?.avgResolutionTime || 0}h</div>
            <p className="text-xs text-muted-foreground">Mean hours to close</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Complaint Submission Trend (30 Days)</CardTitle>
            <CardDescription>Daily volume of incoming grievances</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="day" 
                  tickFormatter={(val) => format(new Date(val), 'MMM dd')}
                />
                <YAxis />
                <Tooltip 
                  labelFormatter={(val) => format(new Date(val), 'PPP')}
                />
                <Line 
                  type="monotone" 
                  dataKey="count" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2} 
                  dot={{ r: 4 }} 
                  activeDot={{ r: 6 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Executive Insights</CardTitle>
            <CardDescription>Automated observations based on municipal data</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 border rounded-lg bg-blue-50">
                <p className="text-sm font-medium text-blue-900">Stable SLA Compliance</p>
                <p className="text-xs text-blue-700 mt-1">
                  Overall SLA compliance is maintaining at {widgets?.slaCompliance}%. 
                  Current resolution speed is consistent with previous month.
                </p>
              </div>
              <div className="p-4 border rounded-lg bg-amber-50">
                <p className="text-sm font-medium text-amber-900">Feedback Volume Notice</p>
                <p className="text-xs text-amber-700 mt-1">
                  Citizen satisfaction is at {widgets?.citizenSatisfaction}/5. 
                  Consider reviewing recent Infrastructure feedback for potential improvements.
                </p>
              </div>
              <div className="p-4 border rounded-lg bg-red-50">
                <p className="text-sm font-medium text-red-900">Escalation Alert</p>
                <p className="text-xs text-red-700 mt-1">
                  {widgets?.escalatedCases} cases are currently escalated. 
                  Prioritize high-priority tickets in Ward 5.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
