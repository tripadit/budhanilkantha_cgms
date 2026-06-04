'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Headphones, 
  Search, 
  UserPlus, 
  LifeBuoy,
  MessageSquare,
  PhoneCall
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function SupportDashboard() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Helpdesk Assistant</h2>
          <p className="text-muted-foreground">
            Assist citizens with complaint filing and account recovery.
          </p>
        </div>
        <Button><UserPlus className="mr-2 h-4 w-4" /> Register New Citizen</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Calls</CardTitle>
            <PhoneCall className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Wait Time</CardTitle>
            <LifeBuoy className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">45s</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Citizen Quick Lookup</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex gap-2">
                <Input placeholder="Search by mobile or name..." />
                <Button variant="secondary"><Search className="h-4 w-4" /></Button>
             </div>
             <div className="p-4 bg-muted rounded-lg text-sm text-center text-muted-foreground">
                Enter details to find citizen records.
             </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Frequent Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2">
             <Button variant="outline" className="h-20 flex flex-col gap-2">
                <MessageSquare className="h-5 w-5" />
                <span>File Complaint</span>
             </Button>
             <Button variant="outline" className="h-20 flex flex-col gap-2">
                <Headphones className="h-5 w-5" />
                <span>Reset OTP</span>
             </Button>
             <Button variant="outline" className="h-20 flex flex-col gap-2">
                <Search className="h-5 w-5" />
                <span>Track Ticket</span>
             </Button>
             <Button variant="outline" className="h-20 flex flex-col gap-2">
                <LifeBuoy className="h-5 w-5" />
                <span>Escalate Now</span>
             </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
