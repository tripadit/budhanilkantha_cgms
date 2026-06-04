'use client';

import { RoutingQueueTable } from '@/features/routing/components/RoutingQueueTable';
import { RoutingAnalyticsWidgets } from '@/features/routing/components/RoutingAnalyticsWidgets';
import { BrainCircuit } from 'lucide-react';

export default function AdminRoutingPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">AI Routing Governance</h2>
          <p className="text-muted-foreground">
            Monitor and manage AI-driven complaint distributions.
          </p>
        </div>
      </div>

      {/* Analytics Widgets */}
      <RoutingAnalyticsWidgets />

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <BrainCircuit className="h-5 w-5 text-primary" />
          <h3 className="text-xl font-semibold">Active Routing Queue</h3>
        </div>
        <RoutingQueueTable />
      </div>
    </div>
  );
}
