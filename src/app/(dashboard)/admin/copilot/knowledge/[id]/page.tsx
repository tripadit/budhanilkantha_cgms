'use client';

import { use, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { KnowledgeForm } from '@/features/knowledge-base/components/KnowledgeForm';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function EditKnowledgePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: article, isLoading } = useQuery({
    queryKey: ['knowledge-article', id],
    queryFn: async () => {
      const res = await api.get(`/knowledge-base/${id}`);
      return res.data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      return api.put(`/knowledge-base/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['knowledge-articles'] });
      queryClient.invalidateQueries({ queryKey: ['knowledge-article', id] });
      toast.success('Knowledge article updated successfully');
      router.push('/admin/copilot/knowledge');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update article');
    }
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/admin/copilot/knowledge">
          <Button variant="ghost" size="icon">
            <ChevronLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Edit Article: {article?.title}</h1>
          <p className="text-muted-foreground">Modify SOP or guideline. Version will be automatically incremented.</p>
        </div>
      </div>

      <div className="bg-card border rounded-lg p-6">
        <KnowledgeForm 
          initialData={article}
          onSubmit={(data) => updateMutation.mutate(data)} 
          isLoading={updateMutation.isPending}
        />
      </div>
    </div>
  );
}
