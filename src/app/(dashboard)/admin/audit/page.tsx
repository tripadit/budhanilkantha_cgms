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
  Download,
  History,
  User,
  ShieldAlert
} from 'lucide-react';

const MOCK_AUDIT_LOGS = [
  { id: 'LOG-001', user: 'Admin User', action: 'Changed SLA Policy', module: 'Settings', ip: '192.168.1.1', timestamp: '2026-05-25 10:30:00' },
  { id: 'LOG-002', user: 'Officer Ram', action: 'Resolved CMP-001', module: 'Tickets', ip: '192.168.1.5', timestamp: '2026-05-25 10:45:00' },
  { id: 'LOG-003', user: 'Support Agent', action: 'Created User u-109', module: 'Users', ip: '192.168.1.12', timestamp: '2026-05-25 11:15:00' },
  { id: 'LOG-004', user: 'Admin User', action: 'Bulk Reassigned 15 tickets', module: 'Workflows', ip: '192.168.1.1', timestamp: '2026-05-25 12:00:00' },
  { id: 'LOG-005', user: 'Super Admin', action: 'System Backup Initiated', module: 'System', ip: '10.0.0.1', timestamp: '2026-05-25 12:30:00' },
];

export default function AdminAudit() {
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-destructive flex items-center gap-2">
            <ShieldAlert className="h-8 w-8" />
            System Audit Logs
          </h2>
          <p className="text-muted-foreground">
            Complete immutable record of all administrative actions and system changes.
          </p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" /> Export Full Audit Trail
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
             <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search logs by action, user or module..." 
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
             </div>
             <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                   <Filter className="mr-2 h-4 w-4" />
                   Filter by Module
                </Button>
             </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[150px]">Timestamp</TableHead>
                <TableHead>User / IP</TableHead>
                <TableHead>Action Performed</TableHead>
                <TableHead>Module</TableHead>
                <TableHead className="text-right">Log ID</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MOCK_AUDIT_LOGS.map((log) => (
                <TableRow key={log.id} className="hover:bg-muted/30">
                  <TableCell className="font-mono text-xs whitespace-nowrap">{log.timestamp}</TableCell>
                  <TableCell>
                     <div className="flex flex-col">
                        <span className="font-medium flex items-center gap-1">
                           <User className="h-3 w-3" /> {log.user}
                        </span>
                        <span className="text-[10px] text-muted-foreground">{log.ip}</span>
                     </div>
                  </TableCell>
                  <TableCell className="text-sm font-medium">{log.action}</TableCell>
                  <TableCell>
                     <Badge variant="secondary">{log.module}</Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs text-muted-foreground">{log.id}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
