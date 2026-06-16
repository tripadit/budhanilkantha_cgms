'use client';

import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { BrainCircuit, Send, Loader2, Bot, User, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import api from '@/lib/api';
import { cn } from '@/lib/utils';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export function CopilotChat({ complaintId }: { complaintId?: string }) {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);

  const chatMutation = useMutation({
    mutationFn: async (text: string) => {
      const res = await api.post('/ai-copilot/chat', { complaintId, query: text });
      return res.data;
    },
    onSuccess: (data) => {
      setMessages((prev) => [...prev, { role: 'assistant', content: data.answer }]);
    },
  });

  const handleSend = () => {
    if (!query.trim()) return;
    const userMsg = query.trim();
    setMessages((prev) => [...prev, { role: 'user', content: userMsg }]);
    setQuery('');
    chatMutation.mutate(userMsg);
  };

  return (
    <Card className="flex flex-col h-[600px] border-primary/20 shadow-lg">
      <CardHeader className="bg-primary/5 pb-4">
        <CardTitle className="flex items-center gap-2 text-primary">
          <BrainCircuit className="w-5 h-5" />
          AI Officer Copilot
          {complaintId && <span className="text-xs font-normal text-muted-foreground ml-auto">Context: {complaintId.slice(0, 8)}</span>}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden p-0">
        <ScrollArea className="h-full p-4">
          <div className="space-y-4">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-[400px] text-center space-y-4 opacity-50">
                <Sparkles className="w-12 h-12 text-primary" />
                <p className="text-sm max-w-[250px]">
                  Ask me about municipal guidelines, similar cases, or how to resolve this complaint.
                </p>
              </div>
            )}
            {messages.map((msg, i) => (
              <div
                key={i}
                className={cn(
                  "flex items-start gap-3 max-w-[85%]",
                  msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                )}
              >
                <div className={cn(
                  "p-2 rounded-full",
                  msg.role === 'user' ? "bg-primary/10" : "bg-muted"
                )}>
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className={cn(
                  "p-3 rounded-2xl text-sm leading-relaxed",
                  msg.role === 'user' 
                    ? "bg-primary text-primary-foreground rounded-tr-none" 
                    : "bg-muted rounded-tl-none border border-border"
                )}>
                  {msg.content}
                </div>
              </div>
            ))}
            {chatMutation.isPending && (
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-full bg-muted">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="p-3 rounded-2xl bg-muted rounded-tl-none border border-border">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
      <CardFooter className="p-4 border-t bg-background">
        <div className="flex w-full items-center space-x-2">
          <Input
            placeholder="Ask copilot..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={chatMutation.isPending}
            className="flex-1"
          />
          <Button size="icon" onClick={handleSend} disabled={chatMutation.isPending || !query.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
