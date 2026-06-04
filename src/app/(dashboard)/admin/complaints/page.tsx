'use client';

import { useState, useEffect } from 'react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  MoreHorizontal, 
  Search, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  ArrowRightLeft,
  Eye,
  Loader2,
  UserPlus
} from 'lucide-react';
import { format } from 'date-fns';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import api from '@/lib/api';
import { toast } from 'sonner';
import Link from 'next/link';

export default function AdminComplaints() {
  const [searchTerm, setSearchTerm] = useState('');
  const [complaints, setComplaints] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Assignment state
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<any>(null);
  const [departments, setDepartments] = useState<any[]>([]);
  const [officers, setOfficers] = useState<any[]>([]);
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [selectedOfficerId, setSelectedOfficerId] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);

  useEffect(() => {
    fetchComplaints();
    fetchInitialData();
  }, []);

  const fetchComplaints = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/complaints');
      setComplaints(response.data);
    } catch (error: any) {
      toast.error('Failed to fetch complaints');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchInitialData = async () => {
    try {
      const [deptRes, officerRes] = await Promise.all([
        api.get('/departments'),
        api.get('/users/officers')
      ]);
      setDepartments(deptRes.data);
      // For demo purposes, we will filter to only show the main demo officer
      setOfficers(officerRes.data.filter((o: any) => o.fullName === 'Health Officer' || officerRes.data.length === 1));
    } catch (error: any) {
      console.error('Failed to fetch departments/officers');
    }
  };

  const handleOpenAssign = (complaint: any) => {
    setSelectedComplaint(complaint);
    // Pre-select Health Officer and their department for the demo
    const demoOfficer = officers.find(o => o.fullName === 'Health Officer') || officers[0];
    if (demoOfficer) {
      setSelectedOfficerId(demoOfficer.id);
      setSelectedDeptId(demoOfficer.departmentId);
    }
    setIsAssignDialogOpen(true);
  };

  const handleAssign = async () => {
    if (!selectedDeptId || !selectedOfficerId) {
      toast.error('Please select both department and officer');
      return;
    }

    setIsAssigning(true);
    try {
      await api.patch(`/complaints/${selectedComplaint.id}/status`, {
        status: 'ASSIGNED',
        departmentId: selectedDeptId,
        officerId: selectedOfficerId,
        comment: 'Assigned by Admin.'
      });
      toast.success('Complaint assigned successfully to Health Officer');
      setIsAssignDialogOpen(false);
      fetchComplaints();
    } catch (error: any) {
      toast.error('Failed to assign complaint');
    } finally {
      setIsAssigning(false);
    }
  };

  const filteredComplaints = complaints.filter(c => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.citizen?.fullName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Complaint Moderation</h2>
          <p className="text-muted-foreground">
            Review, assign, and manage incoming citizen grievances.
          </p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline">Export CSV</Button>
           <Button onClick={fetchComplaints}>Refresh List</Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
             <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search by Tracking ID, title, or citizen..." 
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
             </div>
             <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                   <Filter className="mr-2 h-4 w-4" />
                   Filters
                </Button>
                <Select defaultValue="all">
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="SUBMITTED">Submitted</SelectItem>
                    <SelectItem value="ASSIGNED">Assigned</SelectItem>
                    <SelectItem value="RESOLVED">Resolved</SelectItem>
                  </SelectContent>
                </Select>
             </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[150px]">Tracking ID</TableHead>
                  <TableHead>Issue Title</TableHead>
                  <TableHead>Citizen</TableHead>
                  <TableHead>Ward</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Assignee</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredComplaints.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No complaints found.
                    </TableCell>
                  </TableRow>
                ) : filteredComplaints.map((complaint) => (
                  <TableRow key={complaint.id}>
                    <TableCell className="font-mono text-xs font-bold">{complaint.trackingNumber}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                          <span className="font-medium">{complaint.title}</span>
                          <span className="text-xs text-muted-foreground">{complaint.category}</span>
                      </div>
                    </TableCell>
                    <TableCell>{complaint.citizen?.fullName || 'Unknown'}</TableCell>
                    <TableCell>Ward {complaint.wardNumber}</TableCell>
                    <TableCell>
                      <Badge variant={complaint.status === 'RESOLVED' ? 'success' : 'secondary' as any}>
                        {complaint.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {complaint.officer ? (
                        <div className="flex flex-col text-xs">
                          <span className="font-medium">{complaint.officer.fullName}</span>
                          <span className="text-muted-foreground">{complaint.department?.name}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground italic">Unassigned</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem asChild>
                            <Link href={`/admin/complaints/${complaint.id}`} className="flex items-center w-full">
                              <Eye className="mr-2 h-4 w-4" /> View Details
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-blue-600" onClick={() => handleOpenAssign(complaint)}>
                            <UserPlus className="mr-2 h-4 w-4" /> Approve & Assign
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">
                            <XCircle className="mr-2 h-4 w-4" /> Reject as Spam
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Assign Complaint</DialogTitle>
            <DialogDescription>
              Assign this grievance to a department and a responsible officer.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Select value={selectedDeptId} onValueChange={setSelectedDeptId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="officer">Responsible Officer</Label>
              <Select value={selectedOfficerId} onValueChange={setSelectedOfficerId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select officer" />
                </SelectTrigger>
                <SelectContent>
                  {officers.length > 0 ? (
                    officers.map((officer) => (
                      <SelectItem key={officer.id} value={officer.id}>
                        {officer.fullName}
                      </SelectItem>
                    ))
                  ) : (
                    <div className="p-2 text-xs text-muted-foreground text-center">
                      No officers available
                    </div>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAssignDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAssign} disabled={isAssigning}>
              {isAssigning && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirm Assignment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
