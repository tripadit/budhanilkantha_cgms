'use client';

import { useWardIntelligence } from '@/hooks/useExecutiveIntelligence';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, MapPin, Trophy, AlertCircle } from 'lucide-react';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

export default function WardIntelligencePage() {
  const { data: wards, isLoading } = useWardIntelligence();

  if (isLoading) {
    return (
      <div className="flex h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const bestWards = wards?.slice(0, 3) || [];
  const worstWards = wards?.slice().sort((a: any, b: any) => a.slaPerformance - b.slaPerformance).slice(0, 3) || [];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Ward Intelligence</h2>
        <p className="text-muted-foreground">
          Analyze performance and satisfaction across municipal wards.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Trophy className="h-4 w-4 text-yellow-500" />
              Top Performing Wards
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {bestWards.map((ward: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                      {idx + 1}
                    </div>
                    <span className="font-medium">Ward {ward.wardNumber}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{ward.slaPerformance}% SLA</p>
                    <p className="text-xs text-muted-foreground">{ward.satisfaction}/5 Rating</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-destructive">
              <AlertCircle className="h-4 w-4" />
              Wards Requiring Attention
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {worstWards.map((ward: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-full bg-destructive/10 flex items-center justify-center text-xs font-bold text-destructive">
                      !
                    </div>
                    <span className="font-medium">Ward {ward.wardNumber}</span>
                  </div>
                  <div className="text-right text-destructive">
                    <p className="text-sm font-bold">{ward.slaPerformance}% SLA</p>
                    <p className="text-xs">{ward.escalationRate}% Escalated</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Comprehensive Ward Data</CardTitle>
          <CardDescription>Detailed metrics for all wards</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ward</TableHead>
                <TableHead>Total Volume</TableHead>
                <TableHead>SLA Performance</TableHead>
                <TableHead>Escalation Rate</TableHead>
                <TableHead>Citizen Satisfaction</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {wards?.map((ward: any, index: number) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      Ward {ward.wardNumber}
                    </div>
                  </TableCell>
                  <TableCell>{ward.volume}</TableCell>
                  <TableCell>
                    <div className="w-[100px] flex items-center gap-2">
                      <Progress value={ward.slaPerformance} className="h-2" />
                      <span className="text-xs text-muted-foreground">{ward.slaPerformance}%</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={ward.escalationRate > 10 ? 'destructive' : 'secondary'}>
                      {ward.escalationRate}%
                    </Badge>
                  </TableCell>
                  <TableCell>{ward.satisfaction} / 5</TableCell>
                </TableRow>
              ))}
              {wards?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No ward data available.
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
