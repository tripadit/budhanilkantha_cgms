'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { KnowledgeForm } from '@/features/knowledge-base/components/KnowledgeForm';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';

export default function NewKnowledgePage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return api.post('/knowledge-base', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['knowledge-articles'] });
      toast.success('Knowledge article created successfully');
      router.push('/admin/copilot/knowledge');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create article');
    }
  });

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/admin/copilot/knowledge">
          <Button variant="ghost" size="icon">
            <ChevronLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Create New Article</h1>
          <p className="text-muted-foreground">Add a new SOP, policy or guideline to the municipality knowledge base.</p>
        </div>
      </div>

      <div className="bg-card border rounded-lg p-6">
        <KnowledgeForm 
          onSubmit={(data) => createMutation.mutate(data)} 
          isLoading={createMutation.isPending}
        />
      </div>
    </div>
  );
}
