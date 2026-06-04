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
  Line,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Download, Filter } from 'lucide-react';

const wardData = [
  { name: 'Ward 1', value: 45 },
  { name: 'Ward 2', value: 32 },
  { name: 'Ward 3', value: 78 },
  { name: 'Ward 4', value: 21 },
  { name: 'Ward 5', value: 56 },
  { name: 'Ward 6', value: 43 },
  { name: 'Ward 7', value: 67 },
  { name: 'Ward 8', value: 89 },
];

const resolutionTrends = [
  { month: 'Jan', submitted: 120, resolved: 100 },
  { month: 'Feb', submitted: 150, resolved: 140 },
  { month: 'Mar', submitted: 180, resolved: 160 },
  { month: 'Apr', submitted: 200, resolved: 190 },
  { month: 'May', submitted: 220, resolved: 210 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#ff8042'];

export default function SuperAdminAnalytics() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Global Municipality Analytics</h2>
          <p className="text-muted-foreground">
            Aggregate data across all wards and departments.
          </p>
        </div>
        <div className="flex gap-2">
           <Button variant="outline"><Filter className="mr-2 h-4 w-4" /> Custom Range</Button>
           <Button><Download className="mr-2 h-4 w-4" /> Download Report</Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ward-wise Grievance Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wardData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={80} />
                <Tooltip />
                <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Submission vs Resolution (Monthly)</CardTitle>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={resolutionTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="submitted" stroke="#3b82f6" strokeWidth={3} />
                <Line type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Department Efficiency Overview</CardTitle>
        </CardHeader>
        <CardContent>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-4">
                 <h4 className="text-sm font-semibold text-center">Resolution Speed</h4>
                 <div className="flex justify-center">
                    <PieChart width={200} height={200}>
                       <Pie
                          data={[{ value: 85 }, { value: 15 }]}
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                       >
                          <Cell fill="#10b981" />
                          <Cell fill="#f3f4f6" />
                       </Pie>
                    </PieChart>
                 </div>
                 <p className="text-center text-2xl font-bold">85%</p>
                 <p className="text-center text-xs text-muted-foreground">Within SLA Target</p>
              </div>
              <div className="space-y-4 border-l border-r">
                 <h4 className="text-sm font-semibold text-center">Citizen Satisfaction</h4>
                 <div className="flex justify-center">
                    <PieChart width={200} height={200}>
                       <Pie
                          data={[{ value: 92 }, { value: 8 }]}
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                       >
                          <Cell fill="#3b82f6" />
                          <Cell fill="#f3f4f6" />
                       </Pie>
                    </PieChart>
                 </div>
                 <p className="text-center text-2xl font-bold">4.6/5</p>
                 <p className="text-center text-xs text-muted-foreground">Average Rating</p>
              </div>
              <div className="space-y-4">
                 <h4 className="text-sm font-semibold text-center">Escalation Rate</h4>
                 <div className="flex justify-center">
                    <PieChart width={200} height={200}>
                       <Pie
                          data={[{ value: 4 }, { value: 96 }]}
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                       >
                          <Cell fill="#ef4444" />
                          <Cell fill="#f3f4f6" />
                       </Pie>
                    </PieChart>
                 </div>
                 <p className="text-center text-2xl font-bold">4%</p>
                 <p className="text-center text-xs text-muted-foreground">Tickets requiring intervention</p>
              </div>
           </div>
        </CardContent>
      </Card>
    </div>
  );
}
