'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Plus, 
  Search, 
  FileText, 
  Archive, 
  Eye, 
  Edit, 
  MoreHorizontal, 
  CheckCircle2, 
  XCircle,
  FileSearch
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function KnowledgeListPage() {
  const [search, setSearch] = useState('');
  const queryClient = useQueryClient();

  const { data: articles, isLoading } = useQuery({
    queryKey: ['knowledge-articles', search],
    queryFn: async () => {
      const res = await api.get('/knowledge-base', { params: { search } });
      return res.data;
    },
  });

  const publishMutation = useMutation({
    mutationFn: async ({ id, isPublished }: { id: string, isPublished: boolean }) => {
      return api.put(`/knowledge-base/${id}/publish`, { isPublished });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['knowledge-articles'] });
      toast.success('Status updated');
    },
  });

  const archiveMutation = useMutation({
    mutationFn: async ({ id, isArchived }: { id: string, isArchived: boolean }) => {
      return api.put(`/knowledge-base/${id}/archive`, { isArchived });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['knowledge-articles'] });
      toast.success('Archive status updated');
    },
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Municipal Knowledge Base</h1>
          <p className="text-muted-foreground">Manage official SOPs, policies, and guidelines for AI Copilot.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/copilot/knowledge/analytics">
             <Button variant="outline" className="gap-2">
               <FileSearch className="w-4 h-4" /> Usage Analytics
             </Button>
          </Link>
          <Link href="/admin/copilot/knowledge/new">
            <Button className="gap-2">
              <Plus className="w-4 h-4" /> New Article
            </Button>
          </Link>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search articles..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="border rounded-lg bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Article</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Version</TableHead>
              <TableHead>Last Updated</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                  Loading articles...
                </TableCell>
              </TableRow>
            ) : articles?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                  No articles found.
                </TableCell>
              </TableRow>
            ) : (
              articles?.map((article: any) => (
                <TableRow key={article.id}>
                  <TableCell className="font-medium">
                    <div className="flex flex-col">
                      <span>{article.title}</span>
                      <span className="text-[10px] text-muted-foreground line-clamp-1">{article.content.substring(0, 60)}...</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-[10px]">{article.type}</Badge>
                  </TableCell>
                  <TableCell>
                    {article.isGlobal ? (
                      <Badge variant="outline" className="text-[10px]">GLOBAL</Badge>
                    ) : (
                      <span className="text-sm">{article.department?.name || 'Unassigned'}</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {article.isArchived ? (
                        <Badge variant="destructive" className="gap-1">
                          <Archive className="w-3 h-3" /> Archived
                        </Badge>
                      ) : article.isPublished ? (
                        <Badge className="bg-green-500 hover:bg-green-600 gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Published
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="gap-1 text-muted-foreground">
                          <Eye className="w-3 h-3" /> Draft
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">v{article.version}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(article.updatedAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/admin/copilot/knowledge/${article.id}`} className="flex items-center gap-2">
                            <Edit className="w-4 h-4" /> Edit Article
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => publishMutation.mutate({ id: article.id, isPublished: !article.isPublished })}
                          className="flex items-center gap-2"
                        >
                          {article.isPublished ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                          {article.isPublished ? 'Unpublish' : 'Publish'}
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => archiveMutation.mutate({ id: article.id, isArchived: !article.isArchived })}
                          className="flex items-center gap-2 text-destructive"
                        >
                          <Archive className="w-4 h-4" />
                          {article.isArchived ? 'Restore' : 'Archive'}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
