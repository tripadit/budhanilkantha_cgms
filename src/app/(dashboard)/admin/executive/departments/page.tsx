'use client';

import { useDepartmentIntelligence } from '@/hooks/useExecutiveIntelligence';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Building2, Users } from 'lucide-react';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

export default function DepartmentIntelligencePage() {
  const { data: departments, isLoading } = useDepartmentIntelligence();

  if (isLoading) {
    return (
      <div className="flex h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 75) return 'text-blue-600';
    if (score >= 50) return 'text-amber-500';
    return 'text-destructive';
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Department Intelligence</h2>
        <p className="text-muted-foreground">
          Evaluate departmental performance, workload, and resource utilization.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Performance Leaderboard</CardTitle>
          <CardDescription>Departments ranked by overall efficiency score</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Department</TableHead>
                <TableHead>Performance Score</TableHead>
                <TableHead>SLA Compliance</TableHead>
                <TableHead>Total Workload</TableHead>
                <TableHead>Open Cases</TableHead>
                <TableHead>Resource Utilization</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {departments?.map((dept: any, index: number) => (
                <TableRow key={dept.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-md border bg-muted">
                        <Building2 className="h-4 w-4" />
                      </div>
                      {dept.name}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className={`text-xl font-bold ${getScoreColor(dept.score)}`}>
                      {dept.score}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="w-[100px] flex items-center gap-2">
                      <Progress value={dept.slaCompliance} className="h-2" />
                      <span className="text-xs text-muted-foreground">{dept.slaCompliance}%</span>
                    </div>
                  </TableCell>
                  <TableCell>{dept.workload}</TableCell>
                  <TableCell>
                    <Badge variant={dept.openCases > 50 ? 'destructive' : 'secondary'}>
                      {dept.openCases} pending
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      {dept.officerCount} staff ({dept.utilization} cases/officer)
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {departments?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No department data available.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
