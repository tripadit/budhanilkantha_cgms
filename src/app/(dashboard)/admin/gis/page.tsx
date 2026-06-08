'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Loader2, FilterX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';
import { toast } from 'sonner';

// Dynamically import map to avoid SSR issues
const ComplaintMap = dynamic(() => import('@/features/gis/components/ComplaintMap'), {
  ssr: false,
  loading: () => (
    <div className="h-[calc(100vh-250px)] min-h-[500px] w-full rounded-md border bg-muted flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">Loading GIS Dashboard...</p>
      </div>
    </div>
  ),
});

export default function AdminGISDashboard() {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Filters
  const [status, setStatus] = useState<string>('all');
  const [category, setCategory] = useState<string>('all');
  const [departmentId, setDepartmentId] = useState<string>('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [complaintsRes, deptsRes] = await Promise.all([
          api.get('/complaints/map'),
          api.get('/departments')
        ]);
        setComplaints(complaintsRes.data);
        setDepartments(deptsRes.data);
      } catch (error) {
        toast.error('Failed to load map data');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredComplaints = complaints.filter(c => {
    if (status !== 'all' && c.status !== status) return false;
    if (category !== 'all' && c.category !== category) return false;
    if (departmentId !== 'all' && c.departmentId !== departmentId) return false;
    return true;
  });

  const categories = Array.from(new Set(complaints.map(c => c.category)));

  const clearFilters = () => {
    setStatus('all');
    setCategory('all');
    setDepartmentId('all');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">GIS Dashboard</h2>
          <p className="text-muted-foreground">Spatial visualization of grievances across the municipality.</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-wrap gap-4 items-end">
          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="SUBMITTED">Submitted</SelectItem>
                <SelectItem value="ASSIGNED">Assigned</SelectItem>
                <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                <SelectItem value="RESOLVED">Resolved</SelectItem>
                <SelectItem value="ESCALATED">Escalated</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Department</Label>
            <Select value={departmentId} onValueChange={setDepartmentId}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Departments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map(dept => (
                  <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button variant="ghost" onClick={clearFilters} className="h-10">
            <FilterX className="h-4 w-4 mr-2" />
            Clear
          </Button>

          <div className="ml-auto text-sm text-muted-foreground">
            Showing <span className="font-bold text-foreground">{filteredComplaints.length}</span> geocoded complaints
          </div>
        </CardContent>
      </Card>

      <ComplaintMap complaints={filteredComplaints} />
    </div>
  );
}
