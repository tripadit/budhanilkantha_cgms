'use client';

import { use, useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  User, 
  Building2,
  CheckCircle2,
  Clock,
  MessageSquare,
  Loader2,
  Star,
  ImageIcon
} from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import api from '@/lib/api';
import { toast } from 'sonner';
import { Textarea } from '@/components/ui/textarea';

export default function ComplaintDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [complaint, setComplaint] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedbackComment, setFeedbackComment] = useState('');

  const fetchComplaint = async () => {
    try {
      const response = await api.get(`/complaints/${id}`);
      setComplaint(response.data);
    } catch (error: any) {
      toast.error('Failed to fetch complaint details');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const handleFeedbackSubmit = async () => {
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }
    setIsSubmittingFeedback(true);
    try {
      await api.patch(`/complaints/${id}/status`, {
        status: 'CLOSED',
        comment: `Citizen closed the case with ${rating} stars. Feedback: ${feedbackComment}`
      });
      toast.success('Thank you for your feedback! Case closed.');
      fetchComplaint();
    } catch (error: any) {
      toast.error('Failed to submit feedback');
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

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

  const isResolved = complaint.status === 'RESOLVED';
  const isClosed = complaint.status === 'CLOSED';
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/citizen/complaints"><ArrowLeft className="h-5 w-5" /></Link>
        </Button>
        <h2 className="text-3xl font-bold tracking-tight">{complaint.trackingNumber}</h2>
        <Badge variant={isClosed ? 'default' : (isResolved ? 'success' : 'secondary') as any}>
          {complaint.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {isResolved && !isClosed && (
            <Card className="border-green-200 bg-green-50 shadow-md animate-in fade-in slide-in-from-top-4 duration-500">
               <CardHeader>
                  <CardTitle className="text-green-800 flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5" />
                    Problem Resolved?
                  </CardTitle>
                  <CardDescription className="text-green-700">
                    The officer has marked this issue as resolved. Please confirm and provide feedback.
                  </CardDescription>
               </CardHeader>
               <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star 
                        key={star} 
                        className={`h-8 w-8 cursor-pointer transition-colors ${rating >= star ? 'fill-yellow-500 text-yellow-500' : 'text-gray-300'}`}
                        onClick={() => setRating(star)}
                      />
                    ))}
                  </div>
                  <Textarea 
                    placeholder="Tell us about your experience (optional)" 
                    className="bg-white"
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                  />
                  <div className="flex gap-3">
                    <Button onClick={handleFeedbackSubmit} disabled={isSubmittingFeedback}>
                       {isSubmittingFeedback ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                       Confirm & Close Case
                    </Button>
                    <Button variant="outline" className="border-red-200 text-red-700 hover:bg-red-50">
                       Not Satisfied (Reopen)
                    </Button>
                  </div>
               </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>{complaint.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-muted-foreground leading-relaxed">
                {complaint.description}
              </p>
              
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
                    <span>{complaint.location}</span>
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
                    <span>Officer: {complaint.officer?.fullName || 'Not Assigned Yet'}</span>
                 </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Activity Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {complaint.timeline?.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No activity yet.</p>
                ) : complaint.timeline.map((log: any) => (
                  <div key={log.id} className="relative pl-6 border-l-2 border-primary/20 pb-4 last:pb-0">
                    <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-primary border-2 border-background" />
                    <div className="flex flex-col">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm">{log.status}</span>
                        <span className="text-xs text-muted-foreground">{format(new Date(log.createdAt), 'MMM dd, HH:mm')}</span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{log.comment}</p>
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
                 <CardTitle className="text-sm">Service Level Agreement</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                 <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Priority</span>
                    <Badge variant={complaint.priority === 'HIGH' ? 'destructive' : 'outline' as any}>{complaint.priority}</Badge>
                 </div>
                 <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Expected Resolution</span>
                    <span className="text-sm font-medium">48 Hours</span>
                 </div>
              </CardContent>
           </Card>

           <Card>
              <CardHeader>
                 <CardTitle className="text-sm">Action Required</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                 <Button className="w-full justify-start" variant="outline">
                    <MessageSquare className="mr-2 h-4 w-4" /> Add Comment
                 </Button>
                 {!isClosed && (
                   <Button className="w-full justify-start text-destructive" variant="outline">
                      <Clock className="mr-2 h-4 w-4" /> Request Escalation
                   </Button>
                 )}
              </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
