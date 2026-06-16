'use client';

import { use, useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  CheckCircle2, 
  Clock, 
  MapPin, 
  History,
  ShieldCheck,
  Building2,
  User,
  Loader2,
  AlertTriangle
} from 'lucide-react';
import Link from 'next/link';
import api from '@/lib/api';
import { format } from 'date-fns';

export default function PublicTrackingPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const [complaint, setComplaint] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        const response = await api.get(`/complaints/track/${token}`);
        setComplaint(response.data);
      } catch (err: any) {
        setError('Invalid or expired tracking link.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchComplaint();
  }, [token]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-muted/30">
        <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Loading complaint details...</p>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
        <Card className="max-w-md w-full text-center py-8">
          <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <CardTitle className="mb-2">Link Not Found</CardTitle>
          <CardDescription className="mb-6">{error}</CardDescription>
          <Button asChild>
             <Link href="/">Return to Homepage</Link>
          </Button>
        </Card>
      </div>
    );
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

  return (
    <div className="min-h-screen bg-muted/20 py-8 px-4 sm:px-6 lg:px-8">
       <div className="max-w-4xl mx-auto space-y-6">
          <div className="text-center mb-8">
             <div className="inline-flex items-center justify-center bg-primary text-primary-foreground p-2 rounded mb-4 font-bold text-xl">
                BM
             </div>
             <h1 className="text-2xl font-bold tracking-tight">Public Grievance Tracker</h1>
             <p className="text-muted-foreground">Budhanilkantha Municipality</p>
          </div>

          <Card className="overflow-hidden border-t-4 border-t-primary shadow-md">
             <div className="bg-muted/30 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b">
                <div>
                   <div className="flex items-center gap-3 mb-1">
                      <h2 className="text-xl font-bold">{complaint.trackingNumber}</h2>
                      <Badge variant={complaint.status === 'RESOLVED' || complaint.status === 'CLOSED' ? 'success' : 'secondary' as any}>
                        {complaint.status}
                      </Badge>
                   </div>
                   <p className="text-sm text-muted-foreground">Submitted {format(new Date(complaint.createdAt), 'PPP')}</p>
                </div>
                <div className="flex flex-col items-start md:items-end gap-1 text-sm">
                   <span className="flex items-center gap-1.5 text-muted-foreground">
                      <Building2 className="h-4 w-4" /> {complaint.department || 'Pending Assignment'}
                   </span>
                   <span className="flex items-center gap-1.5 text-muted-foreground">
                      <User className="h-4 w-4" /> Officer: {complaint.officer || 'Pending'}
                   </span>
                </div>
             </div>
             <CardContent className="p-6 space-y-8">
                <div>
                   <h3 className="text-lg font-semibold mb-2">{complaint.title}</h3>
                   <Badge variant="outline" className="mb-4">{complaint.category}</Badge>
                   <p className="text-sm leading-relaxed whitespace-pre-wrap bg-muted/30 p-4 rounded-lg border border-dashed">
                      {complaint.description}
                   </p>
                </div>

                {complaint.evidence && complaint.evidence.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="font-semibold flex items-center gap-2 text-green-700">
                      <ShieldCheck className="h-5 w-5" /> Official Resolution Evidence
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {complaint.evidence.map((ev: any) => (
                        <div key={ev.id} className="flex gap-4 p-3 border rounded-lg bg-green-50/30">
                          <img 
                            src={`${apiUrl}${ev.url}`} 
                            alt="Evidence" 
                            className="w-20 h-20 rounded object-cover border cursor-pointer hover:opacity-80"
                            onClick={() => window.open(`${apiUrl}${ev.url}`, '_blank')}
                          />
                          <div className="space-y-1 py-1">
                            <p className="font-medium text-sm line-clamp-2">{ev.caption}</p>
                            <p className="text-xs text-muted-foreground">{format(new Date(ev.createdAt), 'MMM d, yyyy')}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                   <h4 className="font-semibold flex items-center gap-2 mb-6">
                      <History className="h-5 w-5 text-primary" /> Activity Timeline
                   </h4>
                   <div className="space-y-6">
                      {complaint.timeline?.map((log: any) => (
                        <div key={log.id} className="relative flex gap-4 pl-4 border-l-2 border-primary/20 pb-6 last:pb-0 last:border-0">
                           <div className="absolute left-[-9px] top-0 h-4 w-4 rounded-full bg-background border-2 border-primary" />
                           <div className="-mt-1.5 space-y-1">
                              <div className="flex items-center gap-2">
                                 <span className="font-semibold text-sm uppercase">{log.status}</span>
                                 <span className="text-xs text-muted-foreground">{format(new Date(log.createdAt), 'PPP p')}</span>
                              </div>
                              <p className="text-sm text-foreground/80">{log.comment}</p>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>

             </CardContent>
          </Card>
          <div className="text-center pb-8">
             <Button variant="link" asChild>
                <Link href="/">Sign in to manage your grievances</Link>
             </Button>
          </div>
       </div>
    </div>
  );
}
