'use client';

import { useKnowledgeCoverage } from '@/hooks/useKnowledgeBase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Loader2, BookOpen, AlertTriangle, CheckCircle, BarChart3, TrendingUp } from 'lucide-react';

export default function KnowledgeCoverageDashboard() {
  const { data: coverage, isLoading, error } = useKnowledgeCoverage();

  if (isLoading) {
    return (
      <div className="flex h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="bg-destructive/10 border-destructive/20">
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            <p>Failed to load knowledge base coverage data.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const overallScore = coverage?.overallScore || 0;
  const departments = coverage?.departmentCoverage || [];
  const lowCoverageDepts = departments.filter(d => d.coverage < 40);
  const zeroCoverageDepts = departments.filter(d => d.coverage === 0);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Knowledge Base Coverage</h2>
        <p className="text-muted-foreground">
          Monitoring AI RAG readiness across municipal departments.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall RAG Score</CardTitle>
            <BarChart3 className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallScore}%</div>
            <Progress value={overallScore} className="mt-2 h-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Articles</CardTitle>
            <BookOpen className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {departments.reduce((acc, d) => acc + d.articleCount, 0)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Across {departments.length} departments</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Coverage</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lowCoverageDepts.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Departments below 40%</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Gaps</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{zeroCoverageDepts.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Departments with 0 articles</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Departmental Breakdown</CardTitle>
            <CardDescription>Knowledge readiness by department</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {departments.map((dept) => (
                <div key={dept.departmentId} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{dept.name}</span>
                    <span className="text-muted-foreground">{dept.coverage}% ({dept.articleCount} articles)</span>
                  </div>
                  <Progress value={dept.coverage} className="h-1.5" />
                  {dept.suggestedTopics.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {dept.suggestedTopics.slice(0, 3).map((topic, i) => (
                        <Badge key={topic} variant="secondary" className="text-[10px] py-0">
                          Gap: {topic}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className={zeroCoverageDepts.length > 0 ? "border-destructive/50" : ""}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                Urgent Gaps
              </CardTitle>
              <CardDescription>Departments that cannot use AI RAG effectively</CardDescription>
            </CardHeader>
            <CardContent>
              {zeroCoverageDepts.length === 0 ? (
                <div className="flex flex-col items-center py-6 text-center">
                  <CheckCircle className="h-10 w-10 text-green-500 mb-2" />
                  <p className="font-medium text-muted-foreground">All departments have baseline coverage.</p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {zeroCoverageDepts.map(dept => (
                    <li key={dept.departmentId} className="flex items-center justify-between p-3 border rounded-lg bg-destructive/5">
                      <span className="font-medium">{dept.name}</span>
                      <Badge variant="destructive">0% Coverage</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Recommendations
              </CardTitle>
              <CardDescription>Suggested actions to improve overall RAG accuracy</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-4">
                <li className="flex gap-3">
                  <div className="bg-primary/10 p-2 rounded-full h-fit mt-1">
                    <CheckCircle className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm text-primary">Priority: Global SOPs</p>
                    <p className="text-xs text-muted-foreground">Upload cross-departmental standard operating procedures for general inquiry handling.</p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <div className="bg-primary/10 p-2 rounded-full h-fit mt-1">
                    <CheckCircle className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm text-primary">Departmental FAQs</p>
                    <p className="text-xs text-muted-foreground">Target departments with low coverage and convert their common resolution notes into KB articles.</p>
                  </div>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
