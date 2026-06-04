'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  ShieldCheck, 
  FileCheck, 
  AlertCircle, 
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

export default function AuditorCompliance() {
  const complianceChecks = [
    { title: 'Data Privacy (GDPR/Local)', status: 'Pass', score: 100 },
    { title: 'SLA Response Time', status: 'Warning', score: 82 },
    { title: 'Citizen Feedback Loop', status: 'Pass', score: 95 },
    { title: 'Audit Trail Integrity', status: 'Pass', score: 100 },
    { title: 'Officer Response Quality', status: 'Review', score: 74 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Compliance Monitoring</h2>
        <p className="text-muted-foreground">
          Real-time assessment of municipality performance against legal and service standards.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
               <ShieldCheck className="h-5 w-5 text-green-600" />
               Standard Operating Procedures (SOP)
            </CardTitle>
            <CardDescription>Automated check of protocol adherence.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {complianceChecks.map((check) => (
              <div key={check.title} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{check.title}</span>
                  <Badge variant={
                    check.status === 'Pass' ? 'success' : 
                    check.status === 'Warning' ? 'outline' : 'destructive'
                  }>
                    {check.status}
                  </Badge>
                </div>
                <Progress value={check.score} className="h-1.5" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
               <AlertCircle className="h-5 w-5 text-destructive" />
               High-Risk Exceptions
            </CardTitle>
            <CardDescription>Cases flagged for immediate independent review.</CardDescription>
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
                <div className="p-4 border rounded-xl bg-destructive/5 flex items-start gap-4">
                   <div className="mt-1 h-8 w-8 rounded-full bg-destructive/10 flex items-center justify-center shrink-0">
                      <XCircle className="text-destructive h-4 w-4" />
                   </div>
                   <div className="flex-1 space-y-1">
                      <h4 className="font-bold text-sm">SLA Breach: CMP-008 (Urgent)</h4>
                      <p className="text-xs text-muted-foreground">Ticket overdue by 48 hours without progress update from Officer.</p>
                      <Button variant="link" size="sm" className="p-0 h-auto text-xs">Investigate <ArrowRight className="ml-1 h-3 w-3" /></Button>
                   </div>
                </div>
                <div className="p-4 border rounded-xl bg-orange-500/5 flex items-start gap-4">
                   <div className="mt-1 h-8 w-8 rounded-full bg-orange-500/10 flex items-center justify-center shrink-0">
                      <Clock className="text-orange-600 h-4 w-4" />
                   </div>
                   <div className="flex-1 space-y-1">
                      <h4 className="font-bold text-sm">Abnormal Feedback: CMP-012</h4>
                      <p className="text-xs text-muted-foreground">1-star rating with comments alleging "no field visit".</p>
                      <Button variant="link" size="sm" className="p-0 h-auto text-xs">View Report <ArrowRight className="ml-1 h-3 w-3" /></Button>
                   </div>
                </div>
             </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
           <CardTitle>Compliance Velocity</CardTitle>
        </CardHeader>
        <CardContent>
           <div className="h-24 flex items-end gap-1">
              {[45, 67, 89, 32, 54, 76, 98, 87, 65, 43, 87, 90, 78, 65, 45, 34, 56, 78, 90, 88].map((h, i) => (
                <div 
                  key={i} 
                  className="flex-1 bg-primary/20 hover:bg-primary transition-colors rounded-t-sm" 
                  style={{ height: `${h}%` }}
                />
              ))}
           </div>
           <div className="flex justify-between text-[10px] text-muted-foreground mt-2 uppercase font-bold tracking-tighter">
              <span>Last 30 Days</span>
              <span>Today</span>
           </div>
        </CardContent>
      </Card>
    </div>
  );
}
