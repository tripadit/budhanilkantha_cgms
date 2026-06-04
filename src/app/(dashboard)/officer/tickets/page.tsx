'use client';

import { useState } from 'react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Filter, 
  Calendar,
  Clock,
  Ticket,
  ChevronRight
} from 'lucide-react';
import { MOCK_COMPLAINTS } from '@/lib/mock-data';
import { format } from 'date-fns';
import Link from 'next/link';

export default function OfficerTickets() {
  const [searchTerm, setSearchTerm] = useState('');
  // Filter for the current mock officer (u3)
  const officerTickets = MOCK_COMPLAINTS.filter(c => c.officerId === 'u3');

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Assigned Tickets</h2>
          <p className="text-muted-foreground">
            Manage and resolve all grievances assigned to your department.
          </p>
        </div>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
               <div className="relative w-full md:w-96">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search tickets..." 
                    className="pl-9"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
               </div>
               <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                     <Filter className="mr-2 h-4 w-4" />
                     Priority
                  </Button>
               </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">ID</TableHead>
                  <TableHead>Issue Title</TableHead>
                  <TableHead>Ward</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>SLA Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {officerTickets.map((ticket) => (
                  <TableRow key={ticket.id} className="group">
                    <TableCell className="font-mono font-bold">{ticket.id}</TableCell>
                    <TableCell>
                       <div className="flex flex-col">
                          <span className="font-medium">{ticket.title}</span>
                          <span className="text-xs text-muted-foreground">{ticket.category}</span>
                       </div>
                    </TableCell>
                    <TableCell>Ward {ticket.wardNumber}</TableCell>
                    <TableCell>
                      <Badge variant={ticket.priority === 'HIGH' ? 'destructive' : 'outline' as any}>
                        {ticket.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                       <div className="flex items-center gap-2">
                          <Clock className="h-3 w-3 text-orange-500" />
                          <span className="text-xs font-medium">18h remaining</span>
                       </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="ghost" asChild>
                        <Link href={`/officer/tickets/${ticket.id}`} className="flex items-center gap-1">
                          Manage <ChevronRight className="h-4 w-4" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
