'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2, TrendingUp, Users, Building2, AlertTriangle, Clock } from 'lucide-react';
import api from '@/lib/api';
import { toast } from 'sonner';

export default function AdminPerformance() {
  const [departmentMetrics, setDepartmentMetrics] = useState<any[]>([]);
  const [officerMetrics, setOfficerMetrics] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPerformanceData = async () => {
      setIsLoading(true);
      try {
        const [deptRes, offRes] = await Promise.all([
          api.get('/performance/departments'),
          api.get('/performance/officers')
        ]);
        setDepartmentMetrics(deptRes.data);
        setOfficerMetrics(offRes.data);
      } catch (error: any) {
        toast.error('Failed to fetch performance data');
      } finally {
        setIsLoading(false);
      }
    };
    fetchPerformanceData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Calculate some top-level summaries
  const totalOpen = departmentMetrics.reduce((sum, d) => sum + d.openCases, 0);
  const totalClosed = departmentMetrics.reduce((sum, d) => sum + d.closedCases, 0);
  const avgSla = departmentMetrics.length > 0 
    ? departmentMetrics.reduce((sum, d) => sum + d.slaComplianceRate, 0) / departmentMetrics.length 
    : 100;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Performance Analytics</h2>
          <p className="text-muted-foreground">
            Monitor department efficiency and officer resolution metrics.
          </p>
        </div>
      </div>

      {/* Top Level Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Open Cases</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalOpen}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Resolved</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalClosed}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg SLA Compliance</CardTitle>
            <Clock className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(avgSla)}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Departments</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{departmentMetrics.length}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" /> Department Breakdown
            </CardTitle>
            <CardDescription>Performance metrics aggregated by department.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Department</TableHead>
                  <TableHead className="text-center">Open</TableHead>
                  <TableHead className="text-center">Resolved</TableHead>
                  <TableHead className="text-center">Avg Resolution (hrs)</TableHead>
                  <TableHead className="text-center">SLA Compliance</TableHead>
                  <TableHead className="text-center">Escalation Rate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {departmentMetrics.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No department data available.</TableCell>
                  </TableRow>
                ) : departmentMetrics.map((dept) => (
                  <TableRow key={dept.departmentId}>
                    <TableCell className="font-medium">{dept.departmentName}</TableCell>
                    <TableCell className="text-center font-mono">{dept.openCases}</TableCell>
                    <TableCell className="text-center font-mono">{dept.closedCases}</TableCell>
                    <TableCell className="text-center font-mono">{dept.avgResolutionTimeHours}h</TableCell>
                    <TableCell className="text-center">
                      <Badge variant={dept.slaComplianceRate < 80 ? 'destructive' : (dept.slaComplianceRate < 95 ? 'secondary' : 'outline' as any)}>
                        {dept.slaComplianceRate}%
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className={`font-mono ${dept.escalationRate > 10 ? 'text-red-600 font-bold' : ''}`}>
                        {dept.escalationRate}%
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" /> Officer Breakdown
            </CardTitle>
            <CardDescription>Individual officer performance and workload.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Officer Name</TableHead>
                  <TableHead className="text-center">Total Assigned</TableHead>
                  <TableHead className="text-center">Resolved</TableHead>
                  <TableHead className="text-center">Avg Resolution (hrs)</TableHead>
                  <TableHead className="text-center">SLA Compliance</TableHead>
                  <TableHead className="text-center">Overdue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {officerMetrics.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No officer data available.</TableCell>
                  </TableRow>
                ) : officerMetrics.map((officer) => (
                  <TableRow key={officer.officerId}>
                    <TableCell className="font-medium">{officer.officerName}</TableCell>
                    <TableCell className="text-center font-mono">{officer.assignedCount}</TableCell>
                    <TableCell className="text-center font-mono">{officer.resolvedCount}</TableCell>
                    <TableCell className="text-center font-mono">{officer.avgResolutionTimeHours}h</TableCell>
                    <TableCell className="text-center">
                      <Badge variant={officer.slaComplianceRate < 80 ? 'destructive' : (officer.slaComplianceRate < 95 ? 'secondary' : 'outline' as any)}>
                        {officer.slaComplianceRate}%
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      {officer.overdueCases > 0 ? (
                        <Badge variant="destructive">{officer.overdueCases}</Badge>
                      ) : (
                        <span className="text-muted-foreground font-mono">0</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
