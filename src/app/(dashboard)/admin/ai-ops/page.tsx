'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, LineChart, Line
} from 'recharts';
import { Loader2, Activity, BrainCircuit, ShieldAlert, Zap, AlertTriangle, AlertOctagon } from 'lucide-react';
import { 
  useRoutingSummary, 
  useRoutingDepartments, 
  useRoutingContextualRules,
  useRoutingBenchmarkHistory 
} from '@/hooks/useRoutingMetrics';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export default function AIOperationsDashboard() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filters = {
    startDate: startDate || undefined,
    endDate: endDate || undefined,
  };

  const { data: summary, isLoading: isSummaryLoading } = useRoutingSummary(filters);
  const { data: departments, isLoading: isDeptsLoading } = useRoutingDepartments(filters);
  const { data: contextualRules, isLoading: isRulesLoading } = useRoutingContextualRules(filters);
  const { data: benchmark, isLoading: isBenchmarkLoading } = useRoutingBenchmarkHistory();

  const isLoading = isSummaryLoading || isDeptsLoading || isRulesLoading || isBenchmarkLoading;

  const consensusData = summary ? [
    { name: 'Agreement', value: summary.agreementRate },
    { name: 'Rule Supremacy', value: summary.ruleSupremacyRate },
    { name: 'GPT Supremacy', value: summary.gptSupremacyRate },
    { name: 'Deadlock', value: summary.deadlockRate },
    { name: 'Conf Conflict', value: summary.confidenceConflictRate },
  ].filter(d => d.value > 0) : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">AI Operations Dashboard</h2>
          <p className="text-muted-foreground">
            System accuracy, logic diagnostics, and model drift.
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
                <CardTitle className="text-sm font-medium">Agreement Rate</CardTitle>
                <Activity className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(summary?.agreementRate || 0).toFixed(1)}%</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Rule Supremacy</CardTitle>
                <ShieldAlert className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(summary?.ruleSupremacyRate || 0).toFixed(1)}%</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">GPT Supremacy</CardTitle>
                <BrainCircuit className="h-4 w-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(summary?.gptSupremacyRate || 0).toFixed(1)}%</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Deadlock Rate</CardTitle>
                <AlertOctagon className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(summary?.deadlockRate || 0).toFixed(1)}%</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Conf Conflict Rate</CardTitle>
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(summary?.confidenceConflictRate || 0).toFixed(1)}%</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-full lg:col-span-3">
              <CardHeader>
                <CardTitle>Consensus Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="h-[300px]">
                {consensusData.length > 0 ? (
                  <div className="h-full flex flex-col">
                    <ResponsiveContainer width="100%" height="70%">
                      <PieChart>
                        <Pie
                          data={consensusData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {consensusData.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(val: any) => `${Number(val).toFixed(1)}%`} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="grid grid-cols-2 gap-2 mt-4">
                      {consensusData.map((entry, index) => (
                        <div key={entry.name} className="flex items-center gap-2 text-xs">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                          <span className="font-medium">{entry.name}: {entry.value.toFixed(1)}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground italic">
                    No consensus data available
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="col-span-full lg:col-span-4">
              <CardHeader>
                <CardTitle>Benchmark Accuracy Trend</CardTitle>
                <CardDescription>Historical performance of the routing engine.</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                {benchmark?.trend?.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={benchmark.trend}>
                      <defs>
                        <linearGradient id="colorAccuracy" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#82ca9d" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="createdAt" tickFormatter={(val) => new Date(val).toLocaleDateString()} />
                      <YAxis domain={[0, 100]} />
                      <Tooltip labelFormatter={(val) => new Date(val).toLocaleString()} formatter={(val) => [`${val}%`, 'Accuracy']} />
                      <Area type="monotone" dataKey="accuracy" stroke="#82ca9d" fillOpacity={1} fill="url(#colorAccuracy)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground italic">
                    No benchmark history available
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-full lg:col-span-4">
              <CardHeader>
                <CardTitle>Contextual Rule Activation</CardTitle>
                <CardDescription>Effectiveness of deterministic rule overrides.</CardDescription>
              </CardHeader>
              <CardContent className="h-[350px]">
                {contextualRules && contextualRules.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={contextualRules} layout="vertical" margin={{ left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                      <XAxis type="number" />
                      <YAxis dataKey="ruleId" type="category" width={120} />
                      <Tooltip formatter={(val, name) => [name === 'percentage' ? `${(val as number).toFixed(1)}%` : val, name === 'percentage' ? 'Activation Rate' : 'Count']} />
                      <Bar dataKey="activationCount" name="Count" fill="#8884d8" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">No contextual rules fired</div>
                )}
              </CardContent>
            </Card>

            <Card className="col-span-full lg:col-span-3">
              <CardHeader>
                <CardTitle>Department Average Confidence</CardTitle>
              </CardHeader>
              <CardContent className="h-[350px]">
                {departments && departments.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={departments}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="departmentCode" />
                      <YAxis domain={[0, 100]} />
                      <Tooltip formatter={(val) => [`${val}%`, 'Avg Confidence']} />
                      <Bar dataKey="avgConfidence" fill="#0088FE" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">No data available</div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
