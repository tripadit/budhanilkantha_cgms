'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Ticket, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Calendar,
  Loader2,
  History as HistoryIcon,
  TrendingUp,
  AlertTriangle,
  ClipboardCheck
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useAuthStore } from '@/store/useAuthStore';
import api from '@/lib/api';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function OfficerDashboard() {
  const user = useAuthStore((state) => state.user);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = async () => {
    if (!user?.id) return;
    setIsLoading(true);
    try {
      const [complaintsRes, statsRes] = await Promise.all([
        api.get('/complaints'),
        api.get('/complaints/officer-stats')
      ]);
      setComplaints(complaintsRes.data);
      setStats(statsRes.data);
    } catch (error: any) {
      toast.error('Failed to fetch dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user?.id]);

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const activeTickets = complaints.filter(c => c.status !== 'RESOLVED' && c.status !== 'REJECTED' && c.status !== 'CLOSED');
  const resolvedTickets = complaints.filter(c => c.status === 'RESOLVED' || c.status === 'CLOSED');

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Officer Workload</h2>
          <p className="text-muted-foreground">
            {user?.role === 'DEPARTMENT_HEAD' ? 'Manage department grievances and assignments.' : 'Manage your assigned tasks and update resolution progress.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="px-4 py-1 text-sm">
            {user?.role?.replace('_', ' ')}
          </Badge>
          <Button size="sm" variant="outline" onClick={fetchDashboardData}>
            Refresh Data
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider">Assigned</CardTitle>
            <Ticket className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalAssigned || 0}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-yellow-50 border-yellow-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-yellow-800">Due Today</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-900">{stats?.pendingReview || 0}</div>
          </CardContent>
        </Card>

        <Card className="bg-red-50 border-red-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-red-800">Overdue</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-900">{stats?.overdue || 0}</div>
          </CardContent>
        </Card>

        <Card className="bg-blue-50 border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-blue-800">Pending Verify</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">
              {complaints.filter(c => c.status === 'RESOLVED').length}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-50 border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-green-800">Resolved Mo.</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">{stats?.resolvedThisMonth || 0}</div>
          </CardContent>
        </Card>

        <Card className="bg-purple-50 border-purple-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-purple-800">SLA Compliance</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-900">92%</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="active" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="active">Active Tickets ({activeTickets.length})</TabsTrigger>
          <TabsTrigger value="history">Resolved History ({resolvedTickets.length})</TabsTrigger>
        </TabsList>
        
        <TabsContent value="active" className="mt-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Work Queue</CardTitle>
              <Button size="sm" asChild variant="ghost">
                <Link href="/officer/tickets">View All</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activeTickets.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed rounded-xl">
                     <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
                     <p className="text-muted-foreground font-medium">All caught up! No pending tickets.</p>
                  </div>
                ) : activeTickets.slice(0, 5).map((ticket) => (
                  <div key={ticket.id} className="p-4 border rounded-xl hover:bg-muted/50 transition-all group">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-muted-foreground">{ticket.trackingNumber}</span>
                          <Badge variant={ticket.priority === 'HIGH' || ticket.priority === 'URGENT' ? 'destructive' : 'outline' as any}>{ticket.priority}</Badge>
                          <Badge variant="secondary">{ticket.status}</Badge>
                        </div>
                        <h4 className="font-semibold text-lg">{ticket.title}</h4>
                        <p className="text-sm text-muted-foreground line-clamp-1">{ticket.description}</p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
                           <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              Created: {format(new Date(ticket.createdAt), 'PPP')}
                           </span>
                           <span className="flex items-center gap-1 text-orange-600 font-medium">
                              <Clock className="h-3 w-3" />
                              SLA: 18h left
                           </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" asChild>
                           <Link href={`/officer/tickets/${ticket.id}`}>Update Progress</Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
                {activeTickets.length > 5 && (
                  <Button variant="ghost" className="w-full" asChild>
                    <Link href="/officer/tickets">Show all {activeTickets.length} active tickets</Link>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HistoryIcon className="h-5 w-5" />
                Completed Work
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {resolvedTickets.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground italic">No history yet.</p>
                ) : resolvedTickets.slice(0, 10).map((ticket) => (
                  <div key={ticket.id} className="p-4 border rounded-xl opacity-80 hover:opacity-100 transition-opacity">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-muted-foreground">{ticket.trackingNumber}</span>
                          <Badge variant={ticket.status === 'CLOSED' ? 'default' : 'success' as any}>
                            {ticket.status}
                          </Badge>
                        </div>
                        <h4 className="font-semibold text-md">{ticket.title}</h4>
                        <p className="text-xs text-muted-foreground">
                          Updated on: {format(new Date(ticket.updatedAt), 'PPP')}
                        </p>
                      </div>
                      <Button variant="ghost" size="sm" asChild>
                         <Link href={`/officer/tickets/${ticket.id}`}>View Details</Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
