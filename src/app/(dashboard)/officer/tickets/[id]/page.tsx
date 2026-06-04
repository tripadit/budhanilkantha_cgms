'use client';

import { use, useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft, 
  CheckCircle2, 
  MessageSquare, 
  Camera, 
  FileCheck,
  History,
  AlertTriangle,
  Loader2,
  ImageIcon
} from 'lucide-react';
import Link from 'next/link';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import api from '@/lib/api';
import { format } from 'date-fns';

export default function OfficerTicketDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [ticket, setTicket] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchTicket = async () => {
    try {
      const response = await api.get(`/complaints/${id}`);
      setTicket(response.data);
    } catch (error: any) {
      toast.error('Failed to fetch ticket details');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTicket();
  }, [id]);

  const handleUpdateStatus = async (status: string) => {
    setIsUpdating(true);
    try {
      await api.patch(`/complaints/${id}/status`, {
        status,
        comment: comment || `Status updated to ${status} by officer.`,
      });
      toast.success(`Ticket status updated to ${status}`);
      fetchTicket();
      setComment('');
    } catch (error: any) {
      toast.error('Failed to update status');
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!ticket) {
    return <div className="text-center py-20">Ticket not found</div>;
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/officer"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <h2 className="text-3xl font-bold tracking-tight">Resolve: {ticket.trackingNumber}</h2>
        </div>
        <div className="flex gap-2">
           <Button 
            variant="outline" 
            className="text-blue-600 border-blue-200 bg-blue-50"
            onClick={() => handleUpdateStatus('IN_PROGRESS')}
            disabled={isUpdating || ticket.status === 'IN_PROGRESS'}
           >
              Set In Progress
           </Button>
           <Button 
            onClick={() => handleUpdateStatus('RESOLVED')}
            disabled={isUpdating || ticket.status === 'RESOLVED'}
           >
              <CheckCircle2 className="mr-2 h-4 w-4" /> Mark as Resolved
           </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Work Order Details</CardTitle>
              <CardDescription>Issue reported by citizen on {format(new Date(ticket.createdAt), 'PPP')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
               <div className="p-4 bg-muted/50 rounded-lg border">
                  <h4 className="font-semibold mb-2">{ticket.title}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {ticket.description}
                  </p>
               </div>

               {/* Attachments Section */}
               {ticket.attachments && ticket.attachments.length > 0 && (
                <div className="space-y-3">
                   <h4 className="text-sm font-semibold flex items-center gap-2">
                      <ImageIcon className="h-4 w-4" /> Attached Evidence
                   </h4>
                   <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {ticket.attachments.map((file: any) => (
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
               
               <div className="space-y-4 pt-4 border-t">
                  <h4 className="font-medium">Update Progress / Add Field Report</h4>
                  <Textarea 
                    placeholder="Describe actions taken, current status, or reasons for delay..." 
                    className="min-h-[150px]"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                  <div className="flex items-center gap-4">
                     <Button variant="outline" size="sm">
                        <Camera className="mr-2 h-4 w-4" /> Add Photos
                     </Button>
                     <Button variant="outline" size="sm">
                        <FileCheck className="mr-2 h-4 w-4" /> Attach Report
                     </Button>
                  </div>
               </div>
            </CardContent>
            <CardFooter className="border-t bg-muted/20">
               <Button className="w-full" onClick={() => handleUpdateStatus(ticket.status)} disabled={isUpdating || !comment}>
                  {isUpdating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <MessageSquare className="mr-2 h-4 w-4" />}
                  Post Update to Timeline
               </Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
               <CardTitle className="text-sm flex items-center gap-2">
                  <History className="h-4 w-4" /> Timeline & History
               </CardTitle>
            </CardHeader>
            <CardContent>
               <div className="space-y-4">
                  {ticket.timeline?.map((log: any) => (
                    <div key={log.id} className="flex gap-3 text-sm border-l-2 border-primary/20 pl-4 py-2">
                       <div className="flex-1">
                          <p className="font-semibold">{log.status} <span className="text-[10px] font-normal text-muted-foreground ml-2">{format(new Date(log.createdAt), 'PPP p')}</span></p>
                          <p className="text-muted-foreground">{log.comment}</p>
                       </div>
                    </div>
                  ))}
               </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
           <Card>
              <CardHeader>
                 <CardTitle className="text-sm">Technical Assignment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                 <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase font-bold">Category</p>
                    <p className="text-sm font-medium">{ticket.category}</p>
                 </div>
                 <div className="space-y-1 border-t pt-2">
                    <p className="text-xs text-muted-foreground uppercase font-bold">Ward Jurisdiction</p>
                    <p className="text-sm font-medium">Ward {ticket.wardNumber}</p>
                 </div>
                 <div className="space-y-1 border-t pt-2">
                    <p className="text-xs text-muted-foreground uppercase font-bold">Priority</p>
                    <Badge variant={ticket.priority === 'HIGH' ? 'destructive' : 'outline' as any}>{ticket.priority}</Badge>
                 </div>
              </CardContent>
           </Card>

           <Card>
              <CardHeader>
                 <CardTitle className="text-sm">Location Details</CardTitle>
              </CardHeader>
              <CardContent>
                 <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm font-medium">{ticket.location}</p>
                 </div>
              </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
