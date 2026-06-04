'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  FileText, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Plus,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useAuthStore } from '@/store/useAuthStore';
import { Complaint } from '@/types';
import api from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function CitizenDashboard() {
  const user = useAuthStore((state) => state.user);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const response = await api.get('/complaints/my');
        setComplaints(response.data);
      } catch (error: any) {
        toast.error('Failed to fetch dashboard data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchComplaints();
  }, []);

  const stats = [
    { title: 'Total Complaints', value: complaints.length.toString(), icon: FileText, color: 'text-blue-600' },
    { title: 'In Progress', value: complaints.filter(c => c.status === 'IN_PROGRESS').length.toString(), icon: Clock, color: 'text-yellow-600' },
    { title: 'Resolved', value: complaints.filter(c => c.status === 'RESOLVED').length.toString(), icon: CheckCircle2, color: 'text-green-600' },
    { title: 'Action Required', value: complaints.filter(c => c.status === 'REOPENED' || c.status === 'REJECTED').length.toString(), icon: AlertCircle, color: 'text-red-600' },
  ];

  const recentComplaints = complaints.slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Namaste, {user?.name?.split(' ')[0] || 'Citizen'}</h2>
          <p className="text-muted-foreground">
            Welcome to the Citizen Grievance Management System.
          </p>
        </div>
        <Button asChild size="lg">
          <Link href="/citizen/new">
            <Plus className="mr-2 h-5 w-5" />
            New Complaint
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : stat.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-full lg:col-span-4">
          <CardHeader>
            <CardTitle>Recent Complaints</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="space-y-4">
                {recentComplaints.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">No complaints yet.</p>
                ) : (
                  recentComplaints.map((complaint) => (
                    <div 
                      key={complaint.id} 
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                    >
                      <div className="space-y-1">
                        <p className="font-medium">{complaint.title}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span className="font-mono">{complaint.trackingNumber}</span>
                          <span>•</span>
                          <span>{format(new Date(complaint.createdAt), 'PPP')}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant={complaint.status === 'RESOLVED' ? 'success' : 'secondary' as any}>
                          {complaint.status}
                        </Badge>
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/citizen/complaints/${complaint.id}`}>View</Link>
                        </Button>
                      </div>
                    </div>
                  ))
                )}
                {complaints.length > 5 && (
                  <Button variant="outline" className="w-full" asChild>
                    <Link href="/citizen/complaints">View All Complaints</Link>
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-full lg:col-span-3">
          <CardHeader>
            <CardTitle>Status Overview</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="space-y-6">
                <div className="flex items-center">
                  <div className="w-full space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">Resolution Rate</span>
                      <span className="text-muted-foreground">
                        {complaints.length > 0 ? Math.round((complaints.filter(c => c.status === 'RESOLVED').length / complaints.length) * 100) : 0}%
                      </span>
                    </div>
                    <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-green-500 transition-all" 
                        style={{ width: `${complaints.length > 0 ? (complaints.filter(c => c.status === 'RESOLVED').length / complaints.length) * 100 : 0}%` }} 
                      />
                    </div>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="w-full space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">SLA Compliance</span>
                      <span className="text-muted-foreground">85%</span>
                    </div>
                    <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 w-[85%]" />
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-primary/5 rounded-lg border border-primary/10">
                  <h4 className="text-sm font-semibold mb-1">Did you know?</h4>
                  <p className="text-xs text-muted-foreground">
                    Complaints with clear photos are resolved 30% faster on average.
                  </p>
                </div>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
