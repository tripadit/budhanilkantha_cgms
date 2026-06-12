'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { Loader2, Activity, BrainCircuit, Clock, AlertCircle, RefreshCw } from 'lucide-react';
import { 
  useRoutingSummary, 
  useRoutingDepartments, 
  useRoutingSpatial 
} from '@/hooks/useRoutingMetrics';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export default function MunicipalOperationsDashboard() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filters = {
    startDate: startDate || undefined,
    endDate: endDate || undefined,
  };

  const { data: summary, isLoading: isSummaryLoading } = useRoutingSummary(filters);
  const { data: departments, isLoading: isDeptsLoading } = useRoutingDepartments(filters);
  const { data: spatial, isLoading: isSpatialLoading } = useRoutingSpatial(filters);

  const isLoading = isSummaryLoading || isDeptsLoading || isSpatialLoading;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Municipal Operations</h2>
          <p className="text-muted-foreground">
            High-level service delivery and workload health.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Input 
            type="date" 
            value={startDate} 
            onChange={(e) => setStartDate(e.target.value)} 
            placeholder="Start Date"
            className="w-auto"
          />
          <span className="text-muted-foreground">to</span>
          <Input 
            type="date" 
            value={endDate} 
            onChange={(e) => setEndDate(e.target.value)} 
            placeholder="End Date"
            className="w-auto"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex h-[40vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Complaints Routed</CardTitle>
                <Activity className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{summary?.totalRouted || 0}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Confidence</CardTitle>
                <BrainCircuit className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{summary?.avgConfidence || 0}%</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Latency</CardTitle>
                <Clock className="h-4 w-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{summary?.avgLatencyMs || 0}ms</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Human Review Rate</CardTitle>
                <AlertCircle className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(summary?.humanReviewRate || 0).toFixed(1)}%</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Reroute Rate</CardTitle>
                <RefreshCw className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(summary?.rerouteRate || 0).toFixed(1)}%</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-full lg:col-span-4">
              <CardHeader>
                <CardTitle>Department Workload</CardTitle>
                <CardDescription>Volume of complaints routed to each department.</CardDescription>
              </CardHeader>
              <CardContent className="h-[350px]">
                {departments && departments.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={departments} layout="vertical" margin={{ left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                      <XAxis type="number" />
                      <YAxis dataKey="departmentCode" type="category" width={80} />
                      <Tooltip />
                      <Bar dataKey="complaintCount" name="Complaints" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">No data available</div>
                )}
              </CardContent>
            </Card>

            <Card className="col-span-full lg:col-span-3">
              <CardHeader>
                <CardTitle>Complaint Volume by Ward</CardTitle>
              </CardHeader>
              <CardContent className="h-[350px]">
                {spatial && spatial.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={spatial}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="wardNumber" tickFormatter={(val) => `W${val}`} />
                      <YAxis />
                      <Tooltip formatter={(val) => [val, 'Complaints']} labelFormatter={(val) => `Ward ${val}`} />
                      <Bar dataKey="count" fill="#8884d8" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">No data available</div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Department Confidence & Review Map</CardTitle>
              <CardDescription>Average confidence and human review rate per department.</CardDescription>
            </CardHeader>
            <CardContent>
              {departments && departments.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead className="bg-muted">
                      <tr>
                        <th className="p-3 border-b">Department</th>
                        <th className="p-3 border-b">Code</th>
                        <th className="p-3 border-b">Avg Confidence</th>
                        <th className="p-3 border-b">Review Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {departments.map((d: any) => (
                        <tr key={d.departmentCode} className="border-b last:border-0 hover:bg-muted/50">
                          <td className="p-3 font-medium">{d.departmentName}</td>
                          <td className="p-3">{d.departmentCode}</td>
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <div className="w-full bg-secondary rounded-full h-2 max-w-[100px]">
                                <div className="bg-green-500 h-2 rounded-full" style={{ width: `${d.avgConfidence}%` }} />
                              </div>
                              <span>{d.avgConfidence}%</span>
                            </div>
                          </td>
                          <td className="p-3">
                            <span className={d.reviewRate > 15 ? 'text-red-500 font-bold' : ''}>
                              {d.reviewRate.toFixed(1)}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">No data available</div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
