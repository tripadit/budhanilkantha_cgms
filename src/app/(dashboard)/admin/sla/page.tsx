'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Clock, 
  Settings, 
  Loader2,
  Building2,
  AlertTriangle,
  Flame
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import api from '@/lib/api';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export default function AdminSLA() {
  const [configs, setConfigs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingConfig, setEditingConfig] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    targetHours: 72,
    warningHours: 48,
    escalationHours: 96,
    isActive: true
  });
  const [isSaving, setIsSaving] = useState(false);

  const fetchConfigs = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/sla/configs');
      setConfigs(response.data);
    } catch (error: any) {
      toast.error('Failed to fetch SLA configurations');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchConfigs();
  }, []);

  const handleEdit = (config: any) => {
    setEditingConfig(config);
    setFormData({
      targetHours: config.targetHours,
      warningHours: config.warningHours,
      escalationHours: config.escalationHours,
      isActive: config.isActive,
    });
    setIsDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await api.put(`/sla/config/${editingConfig.departmentId}`, formData);
      toast.success('SLA Configuration updated');
      setIsDialogOpen(false);
      fetchConfigs();
    } catch (error: any) {
      toast.error('Failed to update SLA configuration');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">SLA Configuration</h2>
          <p className="text-muted-foreground">
            Configure department-specific resolution deadlines and escalation limits.
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {configs.map((config) => (
          <Card key={config.departmentId} className={!config.isActive ? 'opacity-60' : ''}>
            <CardHeader className="pb-4">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Building2 className="h-5 w-5 text-primary" />
                    {config.departmentName}
                  </CardTitle>
                  <CardDescription>Department Baseline SLA</CardDescription>
                </div>
                <Badge variant={config.isActive ? 'success' : 'secondary'} className={config.isActive ? 'bg-green-100 text-green-700' : ''}>
                  {config.isActive ? 'Active' : 'Disabled'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-2 text-center border rounded-xl divide-x p-3 bg-muted/30">
                 <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground flex items-center justify-center gap-1">
                      <Clock className="h-3 w-3" /> Target
                    </p>
                    <p className="text-lg font-bold">{config.targetHours}h</p>
                 </div>
                 <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold text-yellow-600 flex items-center justify-center gap-1">
                      <AlertTriangle className="h-3 w-3" /> Warn
                    </p>
                    <p className="text-lg font-bold text-yellow-700">{config.warningHours}h</p>
                 </div>
                 <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold text-red-600 flex items-center justify-center gap-1">
                      <Flame className="h-3 w-3" /> Escalate
                    </p>
                    <p className="text-lg font-bold text-red-700">{config.escalationHours}h</p>
                 </div>
              </div>
            </CardContent>
            <CardFooter>
               <Button variant="outline" className="w-full" onClick={() => handleEdit(config)}>
                 <Settings className="h-4 w-4 mr-2" /> Edit Limits
               </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <form onSubmit={handleSave}>
            <DialogHeader>
              <DialogTitle>Edit SLA: {editingConfig?.departmentName}</DialogTitle>
              <DialogDescription>
                Adjust the SLA limits. All times are measured in elapsed hours from complaint submission.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>Target Resolution (Hours)</Label>
                <Input 
                  type="number" 
                  value={formData.targetHours} 
                  onChange={e => setFormData({...formData, targetHours: parseInt(e.target.value)})}
                  required
                />
                <p className="text-[10px] text-muted-foreground">The expected time to resolve a standard grievance.</p>
              </div>
              <div className="space-y-2">
                <Label>Warning Threshold (Hours)</Label>
                <Input 
                  type="number" 
                  value={formData.warningHours} 
                  onChange={e => setFormData({...formData, warningHours: parseInt(e.target.value)})}
                  required
                />
                <p className="text-[10px] text-muted-foreground">When to turn UI yellow and trigger "due soon" alerts.</p>
              </div>
              <div className="space-y-2">
                <Label>Escalation Threshold (Hours)</Label>
                <Input 
                  type="number" 
                  value={formData.escalationHours} 
                  onChange={e => setFormData({...formData, escalationHours: parseInt(e.target.value)})}
                  required
                />
                <p className="text-[10px] text-muted-foreground">When to automatically notify the Department Head.</p>
              </div>
              <div className="flex items-center justify-between border-t pt-4">
                <Label>Enforce SLA Rules</Label>
                <Switch 
                  checked={formData.isActive}
                  onCheckedChange={checked => setFormData({...formData, isActive: checked})}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Configuration
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
