'use client';

import { use, useEffect, useState, useRef } from 'react';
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
  ImageIcon,
  MapPin,
  User,
  ShieldCheck,
  BrainCircuit,
  Upload,
  X,
  Send,
  Flag,
  Clock,
  Sparkles
} from 'lucide-react';
import Link from 'next/link';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import api from '@/lib/api';
import { format } from 'date-fns';
import { useAuthStore } from '@/store/useAuthStore';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { IntelligenceCard } from '@/features/ai-copilot/components/IntelligenceCard';
import { ResolutionDraftModal } from '@/features/ai-copilot/components/ResolutionDraftModal';
import { SimilarComplaintsList } from '@/features/ai-copilot/components/SimilarComplaintsList';
import { CopilotChat } from '@/features/ai-copilot/components/CopilotChat';

export default function OfficerTicketDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const currentUser = useAuthStore((state) => state.user);
  const [ticket, setTicket] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  
  // Evidence Upload State
  const [isEvidenceDialogOpen, setIsEvidenceDialogOpen] = useState(false);
  const [evidenceCaption, setEvidenceCaption] = useState('');
  const [evidenceFiles, setEvidenceFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleUploadEvidence = async () => {
    if (evidenceFiles.length === 0) return;
    setIsUpdating(true);
    const formData = new FormData();
    formData.append('caption', evidenceCaption);
    evidenceFiles.forEach(file => {
      formData.append('evidence', file);
    });

    try {
      await api.post(`/complaints/${id}/evidence`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Resolution evidence uploaded');
      setIsEvidenceDialogOpen(false);
      setEvidenceFiles([]);
      setEvidenceCaption('');
      fetchTicket();
    } catch (error: any) {
      toast.error('Failed to upload evidence');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setEvidenceFiles(Array.from(e.target.files));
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
  const currentRouting = ticket.routingHistory?.[0];
  const isDeptHead = currentUser?.role === 'DEPARTMENT_HEAD';

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/officer/tickets"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">{ticket.trackingNumber}</h2>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="secondary">{ticket.status}</Badge>
              <Badge variant={ticket.priority === 'HIGH' || ticket.priority === 'URGENT' ? 'destructive' : 'outline' as any}>
                {ticket.priority} Priority
              </Badge>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
           <ResolutionDraftModal complaintId={id} />
           
           <Button 
            variant="outline" 
            className="text-blue-600 border-blue-200 bg-blue-50"
            onClick={() => handleUpdateStatus('IN_PROGRESS')}
            disabled={isUpdating || ticket.status === 'IN_PROGRESS'}
           >
              Set In Progress
           </Button>
           
           <Dialog open={isEvidenceDialogOpen} onOpenChange={setIsEvidenceDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Upload className="mr-2 h-4 w-4" /> Upload Evidence
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Resolution Evidence</DialogTitle>
                  <DialogDescription>
                    Upload photos or reports to verify the resolution of this grievance.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label>Caption / Summary</Label>
                    <Textarea 
                      placeholder="Describe the work done..." 
                      value={evidenceCaption}
                      onChange={e => setEvidenceCaption(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Files</Label>
                    <div 
                      className="border-2 border-dashed rounded-lg p-8 text-center hover:bg-muted/50 cursor-pointer transition-colors"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Camera className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground font-medium">Click to select photos or documents</p>
                      <input 
                        type="file" 
                        multiple 
                        hidden 
                        ref={fileInputRef} 
                        onChange={handleFileChange}
                        accept="image/*,application/pdf"
                      />
                    </div>
                    {evidenceFiles.length > 0 && (
                      <div className="mt-4 space-y-2">
                        {evidenceFiles.map((file, i) => (
                          <div key={i} className="flex items-center justify-between p-2 bg-muted rounded text-xs">
                            <span className="truncate flex-1">{file.name}</span>
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => {
                              e.stopPropagation();
                              setEvidenceFiles(prev => prev.filter((_, idx) => idx !== i));
                            }}>
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleUploadEvidence} disabled={isUpdating || evidenceFiles.length === 0 || !evidenceCaption}>
                    {isUpdating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
                    Confirm Resolution
                  </Button>
                </DialogFooter>
              </DialogContent>
           </Dialog>

           <Button 
            onClick={() => handleUpdateStatus('RESOLVED')}
            disabled={isUpdating || ticket.status === 'RESOLVED'}
            className="bg-green-600 hover:bg-green-700"
           >
              <CheckCircle2 className="mr-2 h-4 w-4" /> Mark Resolved
           </Button>

           {isDeptHead && (
             <Button variant="outline" className="text-red-600 border-red-200">
                <Flag className="mr-2 h-4 w-4" /> Escalate
             </Button>
           )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* AI Intelligence Card */}
          <IntelligenceCard complaintId={id} />

          {/* Main Details */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Grievance Details</CardTitle>
                <CardDescription>Submitted by {ticket.citizen?.fullName} on {format(new Date(ticket.createdAt), 'PPP')}</CardDescription>
              </div>
              <Badge variant="outline" className="h-6">
                <User className="h-3 w-3 mr-1" /> Citizen: {ticket.citizen?.phoneNumber}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-6">
               <div className="p-4 bg-muted/30 rounded-xl border border-muted-foreground/10">
                  <h4 className="font-semibold text-lg mb-2">{ticket.title}</h4>
                  <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">
                    {ticket.description}
                  </p>
               </div>

               {/* Attachments from Citizen */}
               {ticket.attachments && ticket.attachments.length > 0 && (
                <div className="space-y-3">
                   <h4 className="text-sm font-semibold flex items-center gap-2">
                      <ImageIcon className="h-4 w-4 text-primary" /> Citizen Evidence
                   </h4>
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {ticket.attachments.map((file: any) => (
                        <div key={file.id} className="relative aspect-square rounded-lg overflow-hidden border bg-black/5 group">
                           <img 
                            src={`${apiUrl}${file.url}`} 
                            alt={file.fileName}
                            className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-300 cursor-pointer"
                            onClick={() => window.open(`${apiUrl}${file.url}`, '_blank')}
                           />
                           <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity pointer-events-none">
                              <span className="text-white text-[10px] font-bold">View Original</span>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>
              )}
               
               <div className="space-y-4 pt-4 border-t">
                  <h4 className="font-medium flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-primary" />
                    Internal Progression Log
                  </h4>
                  <Textarea 
                    placeholder="Log site visits, community interactions, or technical findings..." 
                    className="min-h-[120px] bg-muted/10 border-muted"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                  <div className="flex justify-between items-center">
                    <p className="text-[10px] text-muted-foreground italic">Visible to department head and admins</p>
                    <Button 
                      size="sm" 
                      onClick={() => handleUpdateStatus(ticket.status)} 
                      disabled={isUpdating || !comment}
                    >
                       {isUpdating ? <Loader2 className="h-3 w-3 animate-spin mr-2" /> : <Send className="h-3 w-3 mr-2" />}
                       Post Internal Note
                    </Button>
                  </div>
               </div>
            </CardContent>
          </Card>

          {/* Resolution Evidence Display */}
          {ticket.evidence && ticket.evidence.length > 0 && (
            <Card className="border-green-200 bg-green-50/10">
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2 text-green-700">
                  <ShieldCheck className="h-4 w-4" /> Resolution Verification
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {ticket.evidence.map((ev: any) => (
                  <div key={ev.id} className="bg-white p-4 rounded-xl border border-green-100 shadow-sm">
                    <div className="flex flex-col md:flex-row gap-4">
                      <div className="w-full md:w-32 aspect-square rounded-lg overflow-hidden border">
                         <img 
                          src={`${apiUrl}${ev.url}`} 
                          alt="Evidence" 
                          className="w-full h-full object-cover cursor-pointer"
                          onClick={() => window.open(`${apiUrl}${ev.url}`, '_blank')}
                         />
                      </div>
                      <div className="flex-1 space-y-1">
                        <p className="text-sm font-medium">{ev.caption}</p>
                        <div className="flex items-center gap-3 text-[10px] text-muted-foreground mt-2">
                           <span className="font-bold">Uploaded by: {ev.uploadedBy?.fullName}</span>
                           <span>{format(new Date(ev.createdAt), 'PPP p')}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* AI Reasoning */}
          {currentRouting && (
            <Card className="border-purple-200 bg-purple-50/10">
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2 text-purple-700">
                  <BrainCircuit className="h-4 w-4" /> AI Routing Intelligence
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground">AI Department</p>
                    <p className="text-sm font-medium">{currentRouting.targetDepartment?.name}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground">AI Confidence</p>
                    <Badge variant="outline" className="text-purple-600 border-purple-200">{currentRouting.aiConfidence}%</Badge>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground">Urgency Level</p>
                    <Badge variant="secondary" className="capitalize">{currentRouting.aiUrgency?.toLowerCase()}</Badge>
                  </div>
                </div>
                {currentRouting.aiReasoning && (
                  <div className="p-3 bg-white rounded-lg border border-purple-100 text-xs text-muted-foreground leading-relaxed italic">
                    &quot;{typeof currentRouting.aiReasoning === 'string' ? currentRouting.aiReasoning : JSON.stringify(currentRouting.aiReasoning)}&quot;
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Timeline */}
          <Card>
            <CardHeader>
               <CardTitle className="text-sm flex items-center gap-2">
                  <History className="h-4 w-4" /> Comprehensive Timeline
               </CardTitle>
            </CardHeader>
            <CardContent>
               <div className="space-y-6">
                  {ticket.timeline?.map((log: any, idx: number) => (
                    <div key={log.id} className="relative flex gap-4 pl-4 border-l-2 border-primary/20 last:border-l-0 pb-6">
                       <div className="absolute left-[-9px] top-0 h-4 w-4 rounded-full bg-primary/20 border-2 border-white shadow-sm flex items-center justify-center">
                          <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                       </div>
                       <div className="flex-1 -mt-1">
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-xs uppercase tracking-wider">{log.status}</p>
                            <span className="text-[10px] text-muted-foreground">{format(new Date(log.createdAt), 'PPP p')}</span>
                          </div>
                          <p className="text-sm mt-1 text-muted-foreground leading-snug">{log.comment}</p>
                       </div>
                    </div>
                  ))}
               </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
           <SimilarComplaintsList complaintId={id} />

           <Card>
              <CardHeader>
                 <CardTitle className="text-sm">Administrative Metadata</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                 <div className="space-y-1">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold">Assigned Department</p>
                    <p className="text-sm font-semibold flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                      {ticket.department?.name || 'Unassigned'}
                    </p>
                 </div>
                 <div className="space-y-1 border-t pt-2">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold">Assigned Officer</p>
                    <p className="text-sm font-medium flex items-center gap-1.5 text-muted-foreground">
                      <User className="h-3.5 w-3.5" />
                      {ticket.officer?.fullName || 'Not Assigned'}
                    </p>
                 </div>
                 <div className="space-y-1 border-t pt-2">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold">Municipality Category</p>
                    <p className="text-sm font-medium">{ticket.category}</p>
                 </div>
                 <div className="space-y-1 border-t pt-2">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold">Jurisdiction</p>
                    <p className="text-sm font-medium flex items-center gap-1.5">
                       <MapPin className="h-3.5 w-3.5 text-red-500" />
                       Ward {ticket.wardNumber}
                    </p>
                 </div>
              </CardContent>
           </Card>

           <Card>
              <CardHeader>
                 <CardTitle className="text-sm">Geographic Context</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                 <div className="p-3 bg-muted/30 rounded-lg border border-dashed text-center">
                    <p className="text-xs font-medium mb-1">{ticket.location}</p>
                    <p className="text-[10px] text-muted-foreground font-mono">{ticket.latitude?.toFixed(4)}, {ticket.longitude?.toFixed(4)}</p>
                 </div>
                 <Button variant="outline" className="w-full text-xs" onClick={() => window.open(`https://www.google.com/maps?q=${ticket.latitude},${ticket.longitude}`, '_blank')}>
                    <MapPin className="h-3 w-3 mr-2" /> Open in Google Maps
                 </Button>
              </CardContent>
           </Card>

           <Card className={`border-${ticket.slaStatus === 'BREACHED' ? 'red' : ticket.slaStatus === 'WARNING' ? 'yellow' : 'green'}-200 bg-${ticket.slaStatus === 'BREACHED' ? 'red' : ticket.slaStatus === 'WARNING' ? 'yellow' : 'green'}-50/10`}>
              <CardHeader>
                 <CardTitle className={`text-sm flex items-center gap-2 text-${ticket.slaStatus === 'BREACHED' ? 'red' : ticket.slaStatus === 'WARNING' ? 'yellow' : 'green'}-700`}>
                    <Clock className="h-4 w-4" /> SLA Commitment
                 </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                 <div className="flex justify-between text-xs">
                    <span className={`text-${ticket.slaStatus === 'BREACHED' ? 'red' : ticket.slaStatus === 'WARNING' ? 'yellow' : 'green'}-700`}>Status:</span>
                    <span className={`font-bold text-${ticket.slaStatus === 'BREACHED' ? 'red' : ticket.slaStatus === 'WARNING' ? 'yellow' : 'green'}-900`}>{ticket.slaStatus}</span>
                 </div>
                 {ticket.slaDeadline && (
                   <>
                     <div className="w-full bg-muted rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full bg-${ticket.slaStatus === 'BREACHED' ? 'red' : ticket.slaStatus === 'WARNING' ? 'yellow' : 'green'}-600`} style={{ width: ticket.slaStatus === 'BREACHED' ? '100%' : '50%' }}></div>
                     </div>
                     <p className={`text-[10px] italic text-${ticket.slaStatus === 'BREACHED' ? 'red' : ticket.slaStatus === 'WARNING' ? 'yellow' : 'green'}-700`}>
                       Resolution deadline: {format(new Date(ticket.slaDeadline), 'PPP p')}
                     </p>
                   </>
                 )}
                 {!ticket.slaDeadline && (
                   <p className="text-[10px] text-muted-foreground italic">No SLA deadline established yet.</p>
                 )}
              </CardContent>
           </Card>
        </div>
      </div>

      {/* Floating Copilot Button */}
      <Sheet>
        <SheetTrigger asChild>
          <Button 
            className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-2xl bg-primary hover:bg-primary/90 z-50 group"
          >
            <BrainCircuit className="h-6 w-6 text-primary-foreground group-hover:scale-110 transition-transform" />
            <span className="sr-only">Ask Copilot</span>
            <div className="absolute -top-1 -right-1 h-4 w-4 bg-orange-500 rounded-full border-2 border-white animate-pulse" />
          </Button>
        </SheetTrigger>
        <SheetContent className="sm:max-w-md p-0">
          <SheetHeader className="p-4 border-b">
            <SheetTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Officer Copilot
            </SheetTitle>
          </SheetHeader>
          <div className="h-[calc(100vh-80px)]">
             <CopilotChat complaintId={id} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
