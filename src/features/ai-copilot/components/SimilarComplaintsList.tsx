'use client';

import { useQuery } from '@tanstack/react-query';
import { History, ArrowRight, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import api from '@/lib/api';

export function SimilarComplaintsList({ complaintId }: { complaintId: string }) {
  const { data: similar, isLoading } = useQuery({
    queryKey: ['similar-complaints', complaintId],
    queryFn: async () => {
      const res = await api.get(`/ai-copilot/similar/${complaintId}`);
      return res.data;
    },
    enabled: !!complaintId,
  });

  if (isLoading) return <div className="h-40 animate-pulse bg-muted rounded-lg" />;

  if (!similar || similar.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-sm text-muted-foreground">
          No similar complaints found.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <History className="w-4 h-4" />
          Similar Historical Cases
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {similar.map((item: any) => (
          <div key={item.id} className="group border rounded-lg p-3 hover:bg-muted/50 transition-colors">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <Link 
                  href={`/officer/tickets/${item.id}`}
                  className="text-xs font-medium hover:underline flex items-center gap-1"
                >
                  {item.title}
                  <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
                <p className="text-[10px] text-muted-foreground line-clamp-1">{item.description}</p>
              </div>
              <Badge variant="outline" className="text-[10px]">
                {Math.round(item.similarity * 100)}% match
              </Badge>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <Badge className="text-[9px] h-4 uppercase">{item.status}</Badge>
              <span className="text-[10px] text-muted-foreground">
                {new Date(item.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
