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
  UserPlus, 
  MessageSquare,
  History,
  Phone,
  Mail,
  MapPin
} from 'lucide-react';
import { MOCK_USERS } from '@/lib/mock-data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function SupportUsers() {
  const [searchTerm, setSearchTerm] = useState('');
  const citizens = MOCK_USERS.filter(u => u.role === 'CITIZEN');

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Citizen Directory</h2>
          <p className="text-muted-foreground">
            Search and manage citizen accounts to provide direct assistance.
          </p>
        </div>
        <Button>
          <UserPlus className="mr-2 h-4 w-4" /> Register New Citizen
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by Mobile, Name or Email..." 
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Citizen Name</TableHead>
                <TableHead>Mobile Number</TableHead>
                <TableHead>Ward</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {citizens.map((citizen) => (
                <TableRow key={citizen.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={citizen.avatar} />
                        <AvatarFallback>{citizen.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="font-medium">{citizen.name}</span>
                        <span className="text-xs text-muted-foreground">{citizen.email}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    <div className="flex items-center gap-1">
                      <Phone className="h-3 w-3 text-muted-foreground" />
                      {citizen.mobile}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm">
                       <MapPin className="h-3 w-3 text-muted-foreground" />
                       Ward {citizen.ward}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="success" className="bg-green-100 text-green-700 hover:bg-green-100">Verified</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                       <Button size="sm" variant="outline">
                          <MessageSquare className="h-3 w-3 mr-1" /> File Grievance
                       </Button>
                       <Button size="sm" variant="ghost">
                          <History className="h-3 w-3 mr-1" /> History
                       </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
