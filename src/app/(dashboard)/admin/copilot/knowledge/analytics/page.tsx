'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { 
  BrainCircuit, 
  TrendingUp, 
  AlertCircle, 
  Search, 
  ThumbsUp, 
  FileWarning,
  Loader2,
  ChevronLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export default function KnowledgeAnalyticsPage() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['knowledge-analytics'],
    queryFn: async () => {
      const res = await api.get('/knowledge-base/analytics');
      return res.data;
    },
  });

  const { data: gaps, isLoading: isLoadingGaps } = useQuery({
    queryKey: ['knowledge-gaps'],
    queryFn: async () => {
      const res = await api.get('/knowledge-base/gaps');
      return res.data;
    },
  });

  if (isLoading || isLoadingGaps) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const overview = analytics?.overview || {};
  const typeData = analytics?.articlesByType?.map((item: any) => ({
    name: item.type,
    value: item._count,
  })) || [];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/copilot/knowledge">
          <Button variant="ghost" size="icon">
            <ChevronLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Knowledge usage & Analytics</h1>
          <p className="text-muted-foreground">Monitor how the AI Copilot and officers interact with the knowledge base.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Articles</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview.totalArticles}</div>
            <p className="text-xs text-muted-foreground">{overview.publishedArticles} Published</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Copilot Searches</CardTitle>
            <Search className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overview.totalSearches}</div>
            <p className="text-xs text-muted-foreground">In last 100 interactions</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Knowledge Hit Rate</CardTitle>
            <ThumbsUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">{overview.hitRate?.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">{overview.knowledgeHits} Hits / {overview.knowledgeMisses} Misses</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Gaps</CardTitle>
            <FileWarning className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-500">{gaps?.length || 0}</div>
            <p className="text-xs text-muted-foreground">Recurring unanswered queries</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Article Type Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={typeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {typeData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Referenced Articles</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
                {analytics?.topReferenced?.map((item: any, i: number) => (
                  <div key={i} className="flex items-center justify-between border-b pb-2 last:border-0">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{item.title || 'Unknown Article'}</span>
                      <span className="text-[10px] text-muted-foreground">ID: {item.id?.substring(0, 8)}</span>
                    </div>
                    <Badge variant="secondary">{item.count} refs</Badge>
                  </div>
                ))}
                {(!analytics?.topReferenced || analytics.topReferenced.length === 0) && (
                   <p className="text-center py-10 text-muted-foreground text-sm">No data yet.</p>
                )}
             </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center gap-2">
            <AlertCircle className="w-5 h-5 text-orange-500" />
            <CardTitle>Knowledge Gap Detection</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground mb-4">
                The following recurring questions resulted in no municipal knowledge being found. 
                Consider creating new SOPs or articles for these topics.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {gaps?.map((gap: any, i: number) => (
                  <div key={i} className="p-3 border rounded-md bg-muted/30 flex justify-between items-center">
                    <span className="text-sm font-medium italic">"{gap.query}"</span>
                    <Badge variant="outline" className="border-orange-500 text-orange-500">
                      {gap.count} requests
                    </Badge>
                  </div>
                ))}
                {(!gaps || gaps.length === 0) && (
                  <p className="text-center py-10 text-muted-foreground text-sm col-span-2">No gaps detected yet. Good coverage!</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
