'use client';

import { useExecutiveHotspots } from '@/hooks/useExecutiveIntelligence';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, AlertTriangle, TrendingUp, MapPin } from 'lucide-react';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';

export default function HotspotsPage() {
  const { data: hotspots, isLoading } = useExecutiveHotspots();

  if (isLoading) {
    return (
      <div className="flex h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'CRITICAL': return 'bg-destructive text-destructive-foreground';
      case 'HIGH': return 'bg-orange-500 text-white';
      case 'MEDIUM': return 'bg-amber-500 text-white';
      default: return 'bg-blue-500 text-white';
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Hotspot Detection</h2>
        <p className="text-muted-foreground">
          Identify rapidly increasing complaint clusters and anomalies across wards.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-destructive/5 border-destructive/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-destructive">Critical Anomalies</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {hotspots?.filter((h: any) => h.riskLevel === 'CRITICAL').length || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Emerging Hotspots</CardTitle>
          <CardDescription>Ward-level category spikes compared to previous 7 days</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ward</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Current Volume (7d)</TableHead>
                <TableHead>Trend</TableHead>
                <TableHead>Risk Level</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {hotspots?.map((hotspot: any, index: number) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      Ward {hotspot.wardNumber}
                    </div>
                  </TableCell>
                  <TableCell>{hotspot.category}</TableCell>
                  <TableCell>{hotspot.currentVolume}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-red-600">
                      <TrendingUp className="h-4 w-4" />
                      +{hotspot.trend}%
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getRiskColor(hotspot.riskLevel)}>
                      {hotspot.riskLevel}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {hotspots?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No active hotspots detected.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
