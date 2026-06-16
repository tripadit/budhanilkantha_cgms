'use client';

import { use, useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  MessageSquare, 
  Share2, 
  AlertCircle,
  History,
  ShieldCheck,
  Building2,
  User,
  Loader2,
  XCircle,
  Star,
  Camera,
  ImageIcon
} from 'lucide-react';
import Link from 'next/link';
import api from '@/lib/api';
import { toast } from 'sonner';
import { format } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

export default function CitizenComplaintDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [complaint, setComplaint] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyComment, setVerifyComment] = useState('');
  
  // Feedback state
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [isFeedbackDialogOpen, setIsFeedbackDialogOpen] = useState(false);

  const fetchComplaint = async () => {
    setIsLoading(true);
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

  const handleVerify = async (status: 'ACCEPTED' | 'REJECTED') => {
    setIsVerifying(true);
    try {
      await api.post(`/complaints/${id}/verify`, { status, comment: verifyComment });
      toast.success(`Resolution ${status.toLowerCase()}`);
      if (status === 'ACCEPTED') {
         setIsFeedbackDialogOpen(true);
      }
      fetchComplaint();
    } catch (error: any) {
      toast.error('Verification failed');
    } finally {
      setIsVerifying(false);
      setVerifyComment('');
    }
  };

  const handleSubmitFeedback = async () => {
    if (feedbackRating === 0) {
       toast.error("Please provide a rating.");
       return;
    }
    setIsSubmittingFeedback(true);
    try {
      await api.post(`/complaints/${id}/feedback`, { rating: feedbackRating, comment: feedbackComment });
      toast.success('Feedback submitted successfully. Thank you!');
      setIsFeedbackDialogOpen(false);
      fetchComplaint();
    } catch (error: any) {
      toast.error('Failed to submit feedback');
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  const handleShare = () => {
    if (!complaint?.publicToken) {
       toast.error("Sharing not enabled for this complaint yet.");
       return;
    }
    const url = `${window.location.origin}/track/${complaint.publicToken}`;
    navigator.clipboard.writeText(url);
    toast.success('Tracking link copied to clipboard!');
  };

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!complaint) {
    return <div className="text-center py-20 text-muted-foreground">Complaint not found.</div>;
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  const needsVerification = complaint.status === 'RESOLVED';
  const isClosed = complaint.status === 'CLOSED';

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/citizen"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">{complaint.trackingNumber}</h2>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant={complaint.status === 'RESOLVED' || complaint.status === 'CLOSED' ? 'success' : 'secondary' as any}>
                {complaint.status}
              </Badge>
              <span className="text-sm text-muted-foreground">
                Submitted {format(new Date(complaint.createdAt), 'PPP')}
              </span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {complaint.publicToken && (
            <Button variant="outline" onClick={handleShare}>
              <Share2 className="mr-2 h-4 w-4" /> Share Tracking Link
            </Button>
          )}
        </div>
      </div>

      {needsVerification && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-800">
              <CheckCircle2 className="h-5 w-5" /> Resolution Verification Required
            </CardTitle>
            <CardDescription className="text-blue-700">
              The municipality has marked this grievance as resolved. Please verify if the issue has been fixed to your satisfaction.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <Dialog>
                <DialogTrigger asChild>
                   <Button className="bg-green-600 hover:bg-green-700"><CheckCircle2 className="mr-2 h-4 w-4" /> Yes, Issue is Fixed</Button>
                </DialogTrigger>
                <DialogContent>
                   <DialogHeader>
                      <DialogTitle>Accept Resolution</DialogTitle>
                      <DialogDescription>Are you sure you want to close this complaint?</DialogDescription>
                   </DialogHeader>
                   <DialogFooter>
                      <Button onClick={() => handleVerify('ACCEPTED')} disabled={isVerifying}>Confirm & Close</Button>
                   </DialogFooter>
                </DialogContent>
              </Dialog>
              
              <Dialog>
                <DialogTrigger asChild>
                   <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50"><XCircle className="mr-2 h-4 w-4" /> No, Still an Issue</Button>
                </DialogTrigger>
                <DialogContent>
                   <DialogHeader>
                      <DialogTitle>Reject Resolution</DialogTitle>
                      <DialogDescription>Please let us know why the issue is not resolved. This will reopen the complaint for further investigation.</DialogDescription>
                   </DialogHeader>
                   <div className="py-4 space-y-2">
                      <Label>Reason for Rejection</Label>
                      <Textarea value={verifyComment} onChange={e => setVerifyComment(e.target.value)} placeholder="The pothole was only partially filled..." />
                   </div>
                   <DialogFooter>
                      <Button variant="destructive" onClick={() => handleVerify('REJECTED')} disabled={isVerifying || !verifyComment}>Reopen Complaint</Button>
                   </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>
      )}

      {isClosed && !complaint.feedback && (
         <Card className="border-green-200 bg-green-50">
            <CardHeader>
               <CardTitle className="text-green-800 flex items-center gap-2">
                  <Star className="h-5 w-5" /> How did we do?
               </CardTitle>
            </CardHeader>
            <CardContent>
               <Button onClick={() => setIsFeedbackDialogOpen(true)}>Rate Service</Button>
            </CardContent>
         </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{complaint.title}</CardTitle>
              <Badge variant="outline" className="w-fit">{complaint.category}</Badge>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{complaint.description}</p>
              </div>

              {complaint.attachments?.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold flex items-center gap-2">
                    <Camera className="h-4 w-4" /> Your Attachments
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {complaint.attachments.map((file: any) => (
                      <div key={file.id} className="aspect-square rounded-lg overflow-hidden border">
                         <img 
                          src={`${apiUrl}${file.url}`} 
                          alt="Attachment" 
                          className="object-cover w-full h-full cursor-pointer hover:opacity-80 transition-opacity"
                          onClick={() => window.open(`${apiUrl}${file.url}`, '_blank')}
                         />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {complaint.evidence && complaint.evidence.length > 0 && (
             <Card className="border-green-200">
               <CardHeader className="bg-green-50/50 pb-4">
                 <CardTitle className="text-lg flex items-center gap-2 text-green-800">
                   <ShieldCheck className="h-5 w-5" /> Official Resolution Evidence
                 </CardTitle>
               </CardHeader>
               <CardContent className="pt-6 space-y-4">
                 {complaint.evidence.map((ev: any) => (
                   <div key={ev.id} className="flex gap-4">
                     <img 
                       src={`${apiUrl}${ev.url}`} 
                       alt="Evidence" 
                       className="w-32 h-32 rounded-lg object-cover border shadow-sm cursor-pointer hover:opacity-80"
                       onClick={() => window.open(`${apiUrl}${ev.url}`, '_blank')}
                     />
                     <div className="space-y-1">
                       <p className="font-medium text-sm">{ev.caption}</p>
                       <p className="text-xs text-muted-foreground">{format(new Date(ev.createdAt), 'PPP p')}</p>
                     </div>
                   </div>
                 ))}
               </CardContent>
             </Card>
          )}

          <Card>
            <CardHeader>
               <CardTitle className="text-lg flex items-center gap-2">
                  <History className="h-5 w-5" /> Activity Timeline
               </CardTitle>
            </CardHeader>
            <CardContent>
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
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Location Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <div className="space-y-1">
                  <p className="text-sm font-medium">{complaint.location}</p>
                  <p className="text-xs text-muted-foreground">Ward {complaint.wardNumber}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Handling Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <Building2 className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase font-bold">Assigned Department</p>
                  <p className="text-sm font-medium">{complaint.department?.name || 'Pending Assignment'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <User className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase font-bold">Officer in Charge</p>
                  <p className="text-sm font-medium">{complaint.officer?.fullName || 'Pending Assignment'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {complaint.slaDeadline && complaint.status !== 'CLOSED' && complaint.status !== 'RESOLVED' && (
            <Card className="bg-primary/5 border-primary/20">
              <CardHeader>
                 <CardTitle className="text-sm flex items-center gap-2">
                    <Clock className="h-4 w-4" /> Estimated Resolution
                 </CardTitle>
              </CardHeader>
              <CardContent>
                 <p className="text-sm font-semibold">{format(new Date(complaint.slaDeadline), 'PPP')}</p>
                 <p className="text-xs text-muted-foreground mt-1">Based on municipality SLA guidelines</p>
              </CardContent>
            </Card>
          )}

          {complaint.feedback && (
             <Card className="border-orange-200 bg-orange-50/30">
                <CardHeader>
                   <CardTitle className="text-sm text-orange-800">Your Feedback</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                   <div className="flex gap-1 text-orange-500">
                      {[1,2,3,4,5].map(star => (
                         <Star key={star} className={`h-4 w-4 ${star <= complaint.feedback.rating ? 'fill-orange-500' : 'text-orange-200'}`} />
                      ))}
                   </div>
                   {complaint.feedback.comment && (
                     <p className="text-sm italic text-muted-foreground">"{complaint.feedback.comment}"</p>
                   )}
                </CardContent>
             </Card>
          )}
        </div>
      </div>

      <Dialog open={isFeedbackDialogOpen} onOpenChange={setIsFeedbackDialogOpen}>
         <DialogContent>
            <DialogHeader>
               <DialogTitle>Rate Your Experience</DialogTitle>
               <DialogDescription>
                  How satisfied are you with the resolution of this grievance?
               </DialogDescription>
            </DialogHeader>
            <div className="py-6 space-y-6">
               <div className="flex justify-center gap-2">
                  {[1,2,3,4,5].map((star) => (
                     <Button 
                        key={star} 
                        variant="ghost" 
                        size="icon" 
                        className={`h-12 w-12 rounded-full ${feedbackRating >= star ? 'text-orange-500 hover:text-orange-600 hover:bg-orange-50' : 'text-muted-foreground'}`}
                        onClick={() => setFeedbackRating(star)}
                     >
                        <Star className={`h-8 w-8 ${feedbackRating >= star ? 'fill-orange-500' : ''}`} />
                     </Button>
                  ))}
               </div>
               <div className="space-y-2">
                  <Label>Additional Comments (Optional)</Label>
                  <Textarea 
                     value={feedbackComment} 
                     onChange={e => setFeedbackComment(e.target.value)} 
                     placeholder="Tell us what went well or what could be improved..." 
                  />
               </div>
            </div>
            <DialogFooter>
               <Button onClick={handleSubmitFeedback} disabled={isSubmittingFeedback || feedbackRating === 0}>
                  {isSubmittingFeedback && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Submit Feedback
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
    </div>
  );
}
