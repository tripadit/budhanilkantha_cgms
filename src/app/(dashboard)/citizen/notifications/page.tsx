'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Bell, 
  CheckCircle2, 
  AlertTriangle,
  Info,
  Loader2,
  Inbox
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import api from '@/lib/api';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/notifications');
      setNotifications(response.data);
    } catch (error: any) {
      toast.error('Failed to fetch notifications');
    } finally {
      setIsLoading(false);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.post('/notifications/read-all');
      toast.success('All notifications marked as read');
      fetchNotifications();
    } catch (error: any) {
      toast.error('Failed to update notifications');
    }
  };

  const getIcon = (title: string) => {
    if (title.toLowerCase().includes('resolved')) return CheckCircle2;
    if (title.toLowerCase().includes('update') || title.toLowerCase().includes('assigned')) return Info;
    return AlertTriangle;
  };

  const getTypeColor = (title: string) => {
    if (title.toLowerCase().includes('resolved')) return 'success';
    if (title.toLowerCase().includes('update') || title.toLowerCase().includes('assigned')) return 'info';
    return 'warning';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Notification Center</h2>
          <p className="text-muted-foreground">
            Stay updated with your complaint status and municipality alerts.
          </p>
        </div>
        <Button variant="outline" onClick={markAllAsRead} disabled={notifications.length === 0}>
          Mark all as read
        </Button>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-2 lg:w-[300px]">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="unread">Unread ({notifications.filter(n => !n.isRead).length})</TabsTrigger>
        </TabsList>
        
        <TabsContent value="all" className="mt-6 space-y-4">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-20 border-2 border-dashed rounded-xl">
               <Inbox className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
               <h3 className="font-bold text-xl">Inbox is empty</h3>
               <p className="text-muted-foreground">You don't have any notifications at the moment.</p>
            </div>
          ) : (
            notifications.map((notif) => {
              const Icon = getIcon(notif.title);
              const type = getTypeColor(notif.title);
              return (
                <Card key={notif.id} className={`relative overflow-hidden group transition-all ${!notif.isRead ? 'bg-primary/5 border-primary/20' : ''}`}>
                  <div className={
                    `absolute left-0 top-0 bottom-0 w-1 ${
                      type === 'success' ? 'bg-green-500' : 
                      type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
                    }`
                  } />
                  <CardContent className="p-4 flex items-start gap-4">
                    <div className={`p-2 rounded-full ${
                      type === 'success' ? 'bg-green-100 text-green-600' : 
                      type === 'warning' ? 'bg-yellow-100 text-yellow-600' : 'bg-blue-100 text-blue-600'
                    }`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <h4 className={`font-semibold ${!notif.isRead ? 'text-primary' : ''}`}>{notif.title}</h4>
                          {!notif.isRead && <Badge className="h-4 px-1.5 text-[10px]">New</Badge>}
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {notif.message}
                      </p>
                      <div className="flex items-center gap-4 mt-2">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                           <Bell className="h-3 w-3" />
                           <span>Sent via In-App</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </TabsContent>

        <TabsContent value="unread" className="mt-6 space-y-4">
          {notifications.filter(n => !n.isRead).length === 0 ? (
             <div className="text-center py-20 border-2 border-dashed rounded-xl">
                <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-4 opacity-20" />
                <h3 className="font-bold text-xl">All caught up!</h3>
                <p className="text-muted-foreground">No unread notifications.</p>
             </div>
          ) : (
            notifications.filter(n => !n.isRead).map((notif) => {
              const Icon = getIcon(notif.title);
              const type = getTypeColor(notif.title);
              return (
                <Card key={notif.id} className="relative overflow-hidden group transition-all bg-primary/5 border-primary/20">
                  <div className={
                    `absolute left-0 top-0 bottom-0 w-1 ${
                      type === 'success' ? 'bg-green-500' : 
                      type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
                    }`
                  } />
                  <CardContent className="p-4 flex items-start gap-4">
                    <div className={`p-2 rounded-full ${
                      type === 'success' ? 'bg-green-100 text-green-600' : 
                      type === 'warning' ? 'bg-yellow-100 text-yellow-600' : 'bg-blue-100 text-blue-600'
                    }`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-primary">{notif.title}</h4>
                          <Badge className="h-4 px-1.5 text-[10px]">New</Badge>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {notif.message}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
