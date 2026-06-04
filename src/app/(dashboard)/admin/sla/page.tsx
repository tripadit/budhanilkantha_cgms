'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Clock, 
  AlertTriangle, 
  Settings, 
  Plus, 
  BellRing,
  ArrowUpCircle
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

export default function AdminSLA() {
  const slaRules = [
    { priority: 'URGENT', time: '4 Hours', escalation: 'Immediate', notify: 'Dept Head' },
    { priority: 'HIGH', time: '24 Hours', escalation: 'After 12h', notify: 'Supervisor' },
    { priority: 'MEDIUM', time: '3 Days', escalation: 'After 48h', notify: 'Dept Clerk' },
    { priority: 'LOW', time: '7 Days', escalation: 'Manual', notify: 'None' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">SLA Configuration</h2>
          <p className="text-muted-foreground">
            Define resolution timers and escalation matrices for grievances.
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> New SLA Rule
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="h-5 w-5 text-primary" />
              Resolution Timers
            </CardTitle>
            <CardDescription>
              Maximum time allowed for each priority level.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {slaRules.map((rule) => (
              <div key={rule.priority} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Badge variant={rule.priority === 'URGENT' ? 'destructive' : 'outline' as any}>
                    {rule.priority}
                  </Badge>
                  <span className="font-medium text-sm">{rule.time}</span>
                </div>
                <Button variant="ghost" size="sm">Edit</Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <ArrowUpCircle className="h-5 w-5 text-orange-500" />
              Escalation Matrix
            </CardTitle>
            <CardDescription>
              Automatic reassignment and notification triggers.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
               <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-medium">Auto-Escalate Breaches</Label>
                    <p className="text-xs text-muted-foreground">Reassign to Dept Head if SLA fails</p>
                  </div>
                  <Switch defaultChecked />
               </div>
               <div className="flex items-center justify-between border-t pt-4">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-medium">Citizen SMS Alerts</Label>
                    <p className="text-xs text-muted-foreground">Notify citizen on priority change</p>
                  </div>
                  <Switch defaultChecked />
               </div>
               <div className="flex items-center justify-between border-t pt-4">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-medium">Late Night Buffers</Label>
                    <p className="text-xs text-muted-foreground">Pause timers during 10 PM - 6 AM</p>
                  </div>
                  <Switch />
               </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <BellRing className="h-5 w-5 text-blue-500" />
            Notification Triggers
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="h-10 px-4 text-left font-medium">Event</th>
                  <th className="h-10 px-4 text-left font-medium">Recipient</th>
                  <th className="h-10 px-4 text-left font-medium">Channel</th>
                  <th className="h-10 px-4 text-left font-medium">Template</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="p-4">New Ticket</td>
                  <td className="p-4">Officer</td>
                  <td className="p-4">Push, SMS</td>
                  <td className="p-4"><Badge variant="secondary">ticket_assigned_v1</Badge></td>
                </tr>
                <tr className="border-b">
                  <td className="p-4">SLA 80% Used</td>
                  <td className="p-4">Officer, Admin</td>
                  <td className="p-4">Push, WhatsApp</td>
                  <td className="p-4"><Badge variant="secondary">sla_warning_v2</Badge></td>
                </tr>
                <tr className="border-b">
                  <td className="p-4">Resolved</td>
                  <td className="p-4">Citizen</td>
                  <td className="p-4">WhatsApp, SMS</td>
                  <td className="p-4"><Badge variant="secondary">resolution_feedback</Badge></td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
