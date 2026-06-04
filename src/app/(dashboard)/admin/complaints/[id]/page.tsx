'use client';

import { use, useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsTrigger, TabsList } from '@/components/ui/tabs';
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  User, 
  Building2,
  CheckCircle2,
  Clock,
  History,
  Loader2,
  ImageIcon,
  BrainCircuit,
  Settings2
} from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import api from '@/lib/api';
import { toast } from 'sonner';
import { RoutingActions } from '@/features/routing/components/RoutingActions';
import { AIInsightPanel } from '@/features/routing/components/AIInsightPanel';
import { RoutingTimeline } from '@/features/routing/components/RoutingTimeline';

export default function AdminComplaintDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [complaint, setComplaint] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [routingData, setRoutingData] = useState<any>(null);

  const fetchComplaint = useCallback(async () => {
    try {
      const response = await api.get(`/complaints/${id}`);
      setComplaint(response.data);
      
      // Also fetch current routing status for actions
      const routingRes = await api.get(`/admin/routing/queue?complaintId=${id}`);
      if (routingRes.data.items.length > 0) {
        setRoutingData(routingRes.data.items[0]);
      }
    } catch (error: any) {
      toast.error('Failed to fetch complaint details');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchComplaint();
  }, [fetchComplaint]);

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!complaint) {
    return <div className="text-center py-20">Complaint not found</div>;
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/admin/complaints"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <h2 className="text-3xl font-bold tracking-tight">{complaint.trackingNumber}</h2>
          <Badge variant={complaint.status === 'RESOLVED' ? 'success' : 'secondary' as any}>
            {complaint.status}
          </Badge>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/admin/routing">
            <BrainCircuit className="h-4 w-4 mr-2" /> Back to Routing Queue
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="details" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="details">Complaint Details</TabsTrigger>
              <TabsTrigger value="routing" className="flex items-center gap-2">
                <BrainCircuit className="h-4 w-4" /> AI Routing & Governance
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="details" className="space-y-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>{complaint.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="p-4 bg-muted/50 rounded-lg border">
                    <p className="text-sm text-muted-foreground leading-relaxed italic">
                      "{complaint.description}"
                    </p>
                  </div>

                  {/* Attachments Section */}
                  {complaint.attachments && complaint.attachments.length > 0 && (
                    <div className="space-y-3">
                       <h4 className="text-sm font-semibold flex items-center gap-2">
                          <ImageIcon className="h-4 w-4" /> Attached Evidence
                       </h4>
                       <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          {complaint.attachments.map((file: any) => (
                            <div key={file.id} className="relative aspect-video rounded-lg overflow-hidden border bg-muted">
                               <img 
                                src={`${apiUrl}${file.url}`} 
                                alt={file.fileName}
                                className="object-cover w-full h-full hover:scale-105 transition-transform cursor-pointer"
                                onClick={() => window.open(`${apiUrl}${file.url}`, '_blank')}
                               />
                            </div>
                          ))}
                       </div>
                    </div>
                  )}
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                     <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-primary" />
                        <span className="font-medium">{complaint.location}</span>
                     </div>
                     <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-primary" />
                        <span>Submitted {format(new Date(complaint.createdAt), 'PPP')}</span>
                     </div>
                     <div className="flex items-center gap-2 text-sm">
                        <Building2 className="h-4 w-4 text-primary" />
                        <span>{complaint.category} (Ward {complaint.wardNumber})</span>
                     </div>
                     <div className="flex items-center gap-2 text-sm">
                        <User className="h-4 w-4 text-primary" />
                        <span>Citizen: {complaint.citizen?.fullName} ({complaint.citizen?.phoneNumber})</span>
                     </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <History className="h-4 w-4" /> Activity & Resolution Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {complaint.timeline?.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No activity logs recorded.</p>
                    ) : complaint.timeline.map((log: any) => (
                      <div key={log.id} className="relative pl-6 border-l-2 border-primary/20 pb-4 last:pb-0">
                        <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-primary border-2 border-background" />
                        <div className="flex flex-col">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-sm">{log.status}</span>
                            <span className="text-xs text-muted-foreground">{format(new Date(log.createdAt), 'MMM dd, HH:mm')}</span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1 bg-muted/30 p-2 rounded">
                            {log.comment}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="routing" className="space-y-6 mt-6">
              <AIInsightPanel complaintId={id} />
              <RoutingTimeline complaintId={id} />
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-6">
           {/* Governance Control Panel */}
           {routingData && (
             <RoutingActions 
              complaintId={id} 
              currentStatus={routingData.routingStatus}
              onActionComplete={fetchComplaint}
             />
           )}

           <Card>
              <CardHeader>
                 <CardTitle className="text-sm">Administrative Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                 <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase font-bold">Assigned Officer</p>
                    <p className="text-sm font-medium">{complaint.officer?.fullName || 'Unassigned'}</p>
                 </div>
                 <div className="space-y-1 border-t pt-2">
                    <p className="text-xs text-muted-foreground uppercase font-bold">Department</p>
                    <p className="text-sm font-medium">{complaint.department?.name || 'Unassigned'}</p>
                 </div>
                 <div className="space-y-1 border-t pt-2">
                    <p className="text-xs text-muted-foreground uppercase font-bold">Current Priority</p>
                    <Badge variant={complaint.priority === 'HIGH' ? 'destructive' : 'outline' as any}>{complaint.priority}</Badge>
                 </div>
              </CardContent>
           </Card>

           <Card className="bg-primary/5 border-primary/20">
              <CardHeader>
                 <CardTitle className="text-sm">Quick Action</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                 <Button className="w-full" variant="outline" size="sm">
                   Send Reminder to Officer
                 </Button>
                 <Button className="w-full" variant="destructive" size="sm">
                   Escalate to Head
                 </Button>
              </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
