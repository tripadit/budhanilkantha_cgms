'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  Settings, 
  Bell, 
  BarChart3, 
  ShieldAlert, 
  History,
  Building2,
  HelpCircle,
  LogOut,
  Menu,
  BrainCircuit,
  MapPin,
  Activity
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Role } from '@/types';
import { useAuthStore } from '@/store/useAuthStore';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar';

const ROLE_NAV_ITEMS: Record<Role, any[]> = {
  CITIZEN: [
    { title: 'Dashboard', icon: LayoutDashboard, href: '/citizen' },
    { title: 'New Complaint', icon: FileText, href: '/citizen/new' },
    { title: 'My Complaints', icon: History, href: '/citizen/complaints' },
    { title: 'Notifications', icon: Bell, href: '/citizen/notifications' },
  ],
  ADMIN: [
    { title: 'Dashboard', icon: LayoutDashboard, href: '/admin' },
    { title: 'GIS Dashboard', icon: MapPin, href: '/admin/gis' },
    { title: 'AI Operations', icon: Activity, href: '/admin/ai-ops' },
    { title: 'AI Routing Queue', icon: BrainCircuit, href: '/admin/routing' },
    { title: 'Complaints', icon: FileText, href: '/admin/complaints' },
    { title: 'Departments', icon: Building2, href: '/admin/departments' },
    { title: 'Users', icon: Users, href: '/admin/users' },
    { title: 'SLA Config', icon: Settings, href: '/admin/sla' },
    { title: 'Audit Logs', icon: ShieldAlert, href: '/admin/audit' },
  ],
  OFFICER: [
    { title: 'Dashboard', icon: LayoutDashboard, href: '/officer' },
    { title: 'AI Copilot', icon: BrainCircuit, href: '/officer/copilot' },
    { title: 'Assigned Tickets', icon: FileText, href: '/officer/tickets' },
    { title: 'Performance', icon: BarChart3, href: '/officer/performance' },
  ],
  DEPARTMENT_HEAD: [
    { title: 'Dashboard', icon: LayoutDashboard, href: '/officer' },
    { title: 'AI Copilot', icon: BrainCircuit, href: '/officer/copilot' },
    { title: 'Dept Complaints', icon: FileText, href: '/officer/tickets' },
    { title: 'Officer Stats', icon: Users, href: '/officer/performance' },
    { title: 'SLA Dashboard', icon: BarChart3, href: '/admin/sla' },
  ],
  SUPER_ADMIN: [
    { title: 'Global Dashboard', icon: LayoutDashboard, href: '/super-admin' },
    { title: 'GIS Dashboard', icon: MapPin, href: '/admin/gis' },
    { title: 'AI Operations', icon: Activity, href: '/admin/ai-ops' },
    { title: 'AI Routing Queue', icon: BrainCircuit, href: '/admin/routing' },
    { title: 'Settings', icon: Settings, href: '/super-admin/settings' },
    { title: 'Multi-Dept', icon: Building2, href: '/super-admin/departments' },
    { title: 'Global Analytics', icon: BarChart3, href: '/super-admin/analytics' },
  ],
  SUPPORT: [
    { title: 'Helpdesk', icon: LayoutDashboard, href: '/support' },
    { title: 'User Lookup', icon: Users, href: '/support/users' },
  ],
  AUDITOR: [
    { title: 'Overview', icon: LayoutDashboard, href: '/auditor' },
    { title: 'Compliance', icon: ShieldAlert, href: '/auditor/compliance' },
  ],
};

export function AppSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const role = user?.role || 'CITIZEN';
  const navItems = ROLE_NAV_ITEMS[role];

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader className="flex items-center justify-between p-4">
        <div className="flex items-center gap-2 font-bold text-xl">
          <div className="bg-primary text-primary-foreground p-1 rounded">BM</div>
          <span className="group-data-[collapsible=icon]:hidden">Budhanilkantha</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton 
                asChild 
                isActive={pathname === item.href}
                tooltip={item.title}
              >
                <Link href={item.href}>
                  <item.icon className="w-5 h-5" />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={logout} tooltip="Logout">
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
