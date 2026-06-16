'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  BookOpen, 
  Loader2, 
  ExternalLink, 
  FileText, 
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export function KnowledgeSearchPanel() {
  const [query, setQuery] = useState('');
  const [selectedArticle, setSelectedArticle] = useState<any>(null);

  const { data: results, isLoading } = useQuery({
    queryKey: ['knowledge-search', query],
    queryFn: async () => {
      if (query.length < 3) return [];
      const res = await api.get('/knowledge-base/search', { params: { q: query } });
      return res.data;
    },
    enabled: query.length >= 3,
  });

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search SOPs & Guidelines..." 
          className="pl-8"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {isLoading && (
          <Loader2 className="absolute right-2 top-2.5 h-4 w-4 animate-spin text-muted-foreground" />
        )}
      </div>

      <ScrollArea className="h-[400px] pr-4">
        <div className="space-y-3">
          {query.length < 3 ? (
            <div className="text-center py-10 text-muted-foreground space-y-2">
              <BookOpen className="w-8 h-8 mx-auto opacity-20" />
              <p className="text-xs">Type at least 3 characters to search</p>
            </div>
          ) : results?.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground space-y-2">
              <p className="text-xs italic">No matching municipal guidelines found.</p>
            </div>
          ) : (
            results?.map((article: any) => (
              <div 
                key={article.id}
                onClick={() => setSelectedArticle(article)}
                className="p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors group"
              >
                <div className="flex justify-between items-start mb-1">
                  <Badge variant="outline" className="text-[9px] uppercase">{article.type}</Badge>
                  {article.isGlobal && <Badge variant="secondary" className="text-[9px]">GLOBAL</Badge>}
                </div>
                <h4 className="text-sm font-semibold group-hover:text-primary transition-colors flex items-center gap-2">
                  {article.title}
                  <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h4>
                <div 
                  className="text-[11px] text-muted-foreground mt-2 line-clamp-2 italic"
                  dangerouslySetInnerHTML={{ __html: article.snippet || '' }}
                />
              </div>
            ))
          )}
        </div>
      </ScrollArea>

      <Dialog open={!!selectedArticle} onOpenChange={() => setSelectedArticle(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader className="border-b pb-4">
            <div className="flex items-center gap-2 mb-2">
               <Badge variant="secondary">{selectedArticle?.type}</Badge>
               {selectedArticle?.isGlobal && <Badge>GLOBAL POLICY</Badge>}
            </div>
            <DialogTitle className="text-xl flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-primary" />
              {selectedArticle?.title}
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="flex-1 p-4">
            <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap font-sans leading-relaxed">
              {selectedArticle?.content}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
