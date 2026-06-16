'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { FileText, Loader2, Copy, Check, MessageSquare, Send } from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import api from '@/lib/api';
import { toast } from 'sonner';

export function ResolutionDraftModal({ complaintId }: { complaintId: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const draftMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post(`/ai-copilot/resolution-draft/${complaintId}`);
      return res.data;
    },
  });

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(null), 2000);
  };

  const onOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen && !draftMutation.data) {
      draftMutation.mutate();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 border-primary/50 text-primary hover:bg-primary/5">
          <FileText className="w-4 h-4" />
          AI Resolution Draft
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            AI Generated Resolution Drafts
          </DialogTitle>
        </DialogHeader>

        {draftMutation.isPending ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground italic">Analyzing evidence and timeline to draft resolution...</p>
          </div>
        ) : draftMutation.isError ? (
          <div className="py-12 text-center text-destructive">Failed to generate draft. Please try again.</div>
        ) : (
          <Tabs defaultValue="citizen" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="citizen" className="gap-2">
                <MessageSquare className="w-4 h-4" /> Citizen Message
              </TabsTrigger>
              <TabsTrigger value="internal" className="gap-2">
                <FileText className="w-4 h-4" /> Internal Report
              </TabsTrigger>
              <TabsTrigger value="notes" className="gap-2">
                <Check className="w-4 h-4" /> Closure Notes
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="citizen" className="mt-4">
              <ScrollArea className="h-[300px] border rounded-md p-4 bg-muted/30">
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{draftMutation.data?.citizenMessage}</p>
              </ScrollArea>
              <div className="mt-4 flex justify-end">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="gap-2"
                  onClick={() => handleCopy(draftMutation.data?.citizenMessage, 'citizen')}
                >
                  {copied === 'citizen' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied === 'citizen' ? 'Copied' : 'Copy Message'}
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="internal" className="mt-4">
              <ScrollArea className="h-[300px] border rounded-md p-4 bg-muted/30">
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{draftMutation.data?.internalReport}</p>
              </ScrollArea>
              <div className="mt-4 flex justify-end">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="gap-2"
                  onClick={() => handleCopy(draftMutation.data?.internalReport, 'internal')}
                >
                  {copied === 'internal' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied === 'internal' ? 'Copied' : 'Copy Report'}
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="notes" className="mt-4">
              <div className="space-y-4">
                <div className="border rounded-md p-4 bg-muted/30">
                  <h4 className="text-xs font-bold uppercase mb-2">Closure Notes</h4>
                  <p className="text-sm">{draftMutation.data?.closureNotes}</p>
                </div>
                <div className="border rounded-md p-4 bg-primary/5">
                  <h4 className="text-xs font-bold uppercase mb-2">Recommendations</h4>
                  <p className="text-sm">{draftMutation.data?.followUpRecommendations}</p>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        )}
        <DialogFooter className="sm:justify-between items-center text-[10px] text-muted-foreground italic border-t pt-4">
          AI drafts are suggestions. Please review before sending to citizens.
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
