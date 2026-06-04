'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Star 
} from 'lucide-react';

const resolutionData = [
  { month: 'Jan', resolved: 12, target: 15 },
  { month: 'Feb', resolved: 18, target: 15 },
  { month: 'Mar', resolved: 15, target: 15 },
  { month: 'Apr', resolved: 22, target: 15 },
  { month: 'May', resolved: 19, target: 15 },
];

const slaData = [
  { day: 'Mon', compliance: 90 },
  { day: 'Tue', compliance: 85 },
  { day: 'Wed', compliance: 95 },
  { day: 'Thu', compliance: 80 },
  { day: 'Fri', compliance: 88 },
];

export default function OfficerPerformance() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Performance Analytics</h2>
        <p className="text-muted-foreground">
          Track your resolution efficiency and service level compliance.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Resolution Time</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1.8 Days</div>
            <p className="text-xs text-muted-foreground">-0.4 from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">SLA Compliance</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94.2%</div>
            <p className="text-xs text-muted-foreground">+2.1% improvement</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Feedback Rating</CardTitle>
            <Star className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4.9 / 5</div>
            <p className="text-xs text-muted-foreground">Based on 45 reviews</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reopened Rate</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2.4%</div>
            <p className="text-xs text-muted-foreground">Well within 5% limit</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Resolution Volume</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={resolutionData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="resolved" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Line type="monotone" dataKey="target" stroke="#ef4444" strokeWidth={2} dot={false} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Daily SLA Compliance (%)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={slaData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" />
                <YAxis domain={[70, 100]} />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="compliance" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2} 
                  dot={{ r: 4 }} 
                  activeDot={{ r: 6 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quality Awards & Recognition</CardTitle>
        </CardHeader>
        <CardContent>
           <div className="flex flex-wrap gap-4">
              <div className="p-4 border rounded-xl bg-primary/5 flex items-center gap-4 flex-1 min-w-[250px]">
                 <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Star className="text-primary h-6 w-6" />
                 </div>
                 <div>
                    <h4 className="font-bold">Fast Responder</h4>
                    <p className="text-sm text-muted-foreground">Maintained sub-24h response for 30 days.</p>
                 </div>
              </div>
              <div className="p-4 border rounded-xl bg-green-500/5 flex items-center gap-4 flex-1 min-w-[250px]">
                 <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                    <CheckCircle className="text-green-600 h-6 w-6" />
                 </div>
                 <div>
                    <h4 className="font-bold">SLA Champion</h4>
                    <p className="text-sm text-muted-foreground">Zero SLA breaches in the current quarter.</p>
                 </div>
              </div>
           </div>
        </CardContent>
      </Card>
    </div>
  );
}
