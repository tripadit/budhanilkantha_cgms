'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { 
  Building, 
  Map, 
  Globe, 
  Bell, 
  Shield, 
  Save,
  MessageSquare,
  Smartphone
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function SuperAdminSettings() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Municipality Settings</h2>
          <p className="text-muted-foreground">
            Global configuration for Budhanilkantha Municipality CGMS.
          </p>
        </div>
        <Button className="bg-green-600 hover:bg-green-700">
          <Save className="mr-2 h-4 w-4" /> Save All Changes
        </Button>
      </div>

      <Tabs defaultValue="general" className="space-y-4">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="notifications">Communications</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="localization">Localization</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Core Identity</CardTitle>
              <CardDescription>Basic information about the municipality portal.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Municipality Name</Label>
                  <Input defaultValue="Budhanilkantha Municipality" />
                </div>
                <div className="space-y-2">
                  <Label>Portal URL</Label>
                  <Input defaultValue="https://cgms.budhanilkantha.gov.np" />
                </div>
                <div className="space-y-2">
                  <Label>Support Email</Label>
                  <Input defaultValue="support@budhanilkantha.gov.np" />
                </div>
                <div className="space-y-2">
                  <Label>Emergency Hotline</Label>
                  <Input defaultValue="1166" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>System Toggles</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Maintenance Mode</Label>
                  <p className="text-xs text-muted-foreground">Take the system offline for scheduled updates.</p>
                </div>
                <Switch />
              </div>
              <div className="flex items-center justify-between border-t pt-4">
                <div className="space-y-0.5">
                  <Label>Citizen Registration</Label>
                  <p className="text-xs text-muted-foreground">Allow new citizens to create accounts.</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>API Integrations</CardTitle>
              <CardDescription>Configure external messaging services.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 border rounded-xl">
                 <div className="flex items-center gap-4">
                    <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center">
                       <MessageSquare className="text-green-600 h-6 w-6" />
                    </div>
                    <div>
                       <h4 className="font-bold">WhatsApp Business API</h4>
                       <p className="text-xs text-muted-foreground">Meta Cloud API (Connected)</p>
                    </div>
                 </div>
                 <Button variant="outline" size="sm">Configure</Button>
              </div>
              <div className="flex items-center justify-between p-4 border rounded-xl">
                 <div className="flex items-center gap-4">
                    <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                       <Smartphone className="text-blue-600 h-6 w-6" />
                    </div>
                    <div>
                       <h4 className="font-bold">SMS Gateway (Nepal Telecom)</h4>
                       <p className="text-xs text-muted-foreground">Bulk SMS API (Active)</p>
                    </div>
                 </div>
                 <Button variant="outline" size="sm">Configure</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="localization">
          <Card>
            <CardHeader>
              <CardTitle>Language & Region</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Default Language</Label>
                    <p className="text-xs text-muted-foreground">Primary language for the interface.</p>
                  </div>
                  <select className="border rounded px-2 py-1 text-sm bg-background">
                     <option>English (US)</option>
                     <option>Nepali (नेपाली)</option>
                  </select>
               </div>
               <div className="flex items-center justify-between border-t pt-4">
                  <div className="space-y-0.5">
                    <Label>Bilingual Mode</Label>
                    <p className="text-xs text-muted-foreground">Show English and Nepali labels side-by-side.</p>
                  </div>
                  <Switch defaultChecked />
               </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
