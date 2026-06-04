'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  ShieldCheck, 
  Settings2, 
  Globe, 
  Database,
  Smartphone,
  MessageSquare,
  Activity,
  Server
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function SuperAdminDashboard() {
  const systems = [
    { name: 'API Server', status: 'Online', uptime: '99.99%', latency: '45ms' },
    { name: 'Database', status: 'Online', uptime: '100%', latency: '12ms' },
    { name: 'SMS Gateway', status: 'Degraded', uptime: '98.5%', latency: '2s' },
    { name: 'WhatsApp API', status: 'Online', uptime: '99.9%', latency: '1.2s' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">System Administration</h2>
          <p className="text-muted-foreground">
            Global configuration and infrastructure health monitoring.
          </p>
        </div>
        <div className="flex gap-2">
           <Button variant="outline"><Database className="mr-2 h-4 w-4" /> Backup Now</Button>
           <Button variant="destructive"><Server className="mr-2 h-4 w-4" /> Maintenance Mode</Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {systems.map((sys) => (
          <Card key={sys.name}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{sys.name}</CardTitle>
              <div className={`h-2 w-2 rounded-full ${sys.status === 'Online' ? 'bg-green-500' : 'bg-yellow-500'}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{sys.status}</div>
              <div className="flex items-center justify-between text-xs text-muted-foreground mt-1">
                 <span>Uptime: {sys.uptime}</span>
                 <span>Lat: {sys.latency}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
               <Settings2 className="h-5 w-5" />
               Global Municipality Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium">Multi-Language Support</p>
                  <p className="text-xs text-muted-foreground">Enable Nepali translation system</p>
                </div>
                <Button variant="outline" size="sm">Configure</Button>
             </div>
             <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium">WhatsApp Notifications</p>
                  <p className="text-xs text-muted-foreground">Meta Business API integration</p>
                </div>
                <Badge className="bg-green-500">Active</Badge>
             </div>
             <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium">GIS Map Layer</p>
                  <p className="text-xs text-muted-foreground">OpenStreetMap / Google Maps toggle</p>
                </div>
                <Button variant="outline" size="sm">Settings</Button>
             </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
               <Activity className="h-5 w-5" />
               Resource Utilization
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
             <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                   <span>CPU Usage</span>
                   <span className="font-mono">24%</span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full">
                   <div className="h-full bg-blue-500 w-[24%]" />
                </div>
             </div>
             <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                   <span>Memory Usage</span>
                   <span className="font-mono">4.2 GB / 8 GB</span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full">
                   <div className="h-full bg-purple-500 w-[52%]" />
                </div>
             </div>
             <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                   <span>Storage (Cloud)</span>
                   <span className="font-mono">850 GB / 2 TB</span>
                </div>
                <div className="h-2 w-full bg-secondary rounded-full">
                   <div className="h-full bg-orange-500 w-[42%]" />
                </div>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
