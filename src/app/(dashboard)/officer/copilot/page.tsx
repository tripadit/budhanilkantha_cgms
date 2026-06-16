'use client';

import { CopilotChat } from '@/features/ai-copilot/components/CopilotChat';
import { KnowledgeSearchPanel } from '@/features/knowledge-base/components/KnowledgeSearchPanel';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BrainCircuit, BookOpen, Lightbulb } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function OfficerCopilotPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">AI Officer Copilot</h1>
          <p className="text-muted-foreground">Your intelligent assistant for municipal operations.</p>
        </div>
        <Badge variant="outline" className="gap-2 px-3 py-1 border-primary/50 text-primary">
          <BrainCircuit className="w-4 h-4" />
          Knowledge Platform v1
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CopilotChat />
        </div>

        <div className="space-y-6">
          <Card className="border-primary/20 shadow-md">
            <CardHeader className="bg-primary/5">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" />
                Knowledge Base Search
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <KnowledgeSearchPanel />
              <div className="mt-4 pt-4 border-t space-y-2">
                <p className="text-[10px] font-medium text-muted-foreground uppercase">Popular Topics</p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="text-[10px]">Waste SOP</Badge>
                  <Badge variant="secondary" className="text-[10px]">Road Repair</Badge>
                  <Badge variant="secondary" className="text-[10px]">Citizen Ethics</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-primary" />
                Suggested Queries
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                "How do I handle an urgent waste complaint?",
                "What is the SLA for road repair in Ward 4?",
                "Generate an inspection report template for sewage.",
                "How to escalate a ticket to Dept Head?"
              ].map((q, i) => (
                <button 
                  key={i} 
                  className="text-xs text-left w-full p-2 rounded hover:bg-white/50 transition-colors border border-transparent hover:border-primary/20 text-muted-foreground hover:text-primary"
                >
                  {q}
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
