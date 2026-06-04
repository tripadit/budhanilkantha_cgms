'use client';

import { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { 
  ChevronLeft, 
  ChevronRight, 
  Search, 
  Filter, 
  BrainCircuit,
  Eye,
  RefreshCcw,
  Loader2
} from 'lucide-react';
import { useRoutingQueue } from '../hooks/useRoutingQueue';
import { RoutingStatusBadge } from './RoutingStatusBadge';
import { format } from 'date-fns';
import Link from 'next/link';
import api from '@/lib/api';

export function RoutingQueueTable() {
  const { data, isLoading, filters, setFilters, refresh } = useRoutingQueue();
  const [departments, setDepartments] = useState<any[]>([]);

  useEffect(() => {
    const fetchDepts = async () => {
      try {
        const res = await api.get('/departments');
        setDepartments(res.data);
      } catch (e) {}
    };
    fetchDepts();
  }, []);

  if (isLoading && !data) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading AI routing queue...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-muted-foreground">Status</label>
              <Select 
                value={filters.status || 'ALL'} 
                onValueChange={(val) => setFilters({ ...filters, status: val === 'ALL' ? undefined : val as any, page: 1 })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Statuses</SelectItem>
                  <SelectItem value="AI_ASSIGNED">AI Assigned</SelectItem>
                  <SelectItem value="FAILED_AI">AI Failed</SelectItem>
                  <SelectItem value="PENDING_AI">Pending AI</SelectItem>
                  <SelectItem value="ADMIN_APPROVED">Approved</SelectItem>
                  <SelectItem value="ADMIN_REASSIGNED">Reassigned</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-muted-foreground">Department</label>
              <Select 
                value={filters.departmentId || 'ALL'} 
                onValueChange={(val) => setFilters({ ...filters, departmentId: val === 'ALL' ? undefined : val, page: 1 })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Departments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Departments</SelectItem>
                  {departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-muted-foreground">Urgency</label>
              <Select 
                value={filters.urgency || 'ALL'} 
                onValueChange={(val) => setFilters({ ...filters, urgency: val === 'ALL' ? undefined : val as any, page: 1 })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Urgency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Urgency</SelectItem>
                  <SelectItem value="LOW">Low</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="HIGH">High</SelectItem>
                  <SelectItem value="CRITICAL">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end gap-2">
              <Button variant="outline" className="w-full" onClick={() => refresh()}>
                <RefreshCcw className="h-4 w-4 mr-2" /> Refresh
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tracking #</TableHead>
              <TableHead>Citizen</TableHead>
              <TableHead>AI Suggestion</TableHead>
              <TableHead>Confidence</TableHead>
              <TableHead>Urgency</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                  No routing records found.
                </TableCell>
              </TableRow>
            ) : (
              data?.items.map((item) => (
                <TableRow key={item.id} className="group">
                  <TableCell className="font-mono text-xs font-bold">{item.trackingNumber}</TableCell>
                  <TableCell className="text-sm">{item.citizen}</TableCell>
                  <TableCell className="text-sm font-medium">
                    {item.currentDepartment || item.aiDepartment || 'N/A'}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${item.finalConfidence && item.finalConfidence > 80 ? 'bg-green-500' : 'bg-yellow-500'}`} 
                          style={{ width: `${item.finalConfidence || 0}%` }} 
                        />
                      </div>
                      <span className="text-xs font-medium">{item.finalConfidence}%</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className={`text-xs font-bold ${item.aiUrgency === 'CRITICAL' ? 'text-destructive' : ''}`}>
                      {item.aiUrgency || 'N/A'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <RoutingStatusBadge status={item.routingStatus} />
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {format(new Date(item.createdAt), 'MMM dd, yyyy')}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/admin/complaints/${item.complaintId}`}>
                        <Eye className="h-4 w-4 mr-2" /> Review
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between px-2">
        <div className="text-sm text-muted-foreground">
          Showing {data?.items.length} of {data?.total} records
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFilters({ ...filters, page: (filters.page || 1) - 1 })}
            disabled={(filters.page || 1) <= 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="text-sm font-medium">
            Page {filters.page} of {data?.totalPages || 1}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFilters({ ...filters, page: (filters.page || 1) + 1 })}
            disabled={(filters.page || 1) >= (data?.totalPages || 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
