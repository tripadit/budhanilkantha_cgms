'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Building2, 
  MapPin, 
  Layers, 
  Users, 
  ArrowRight,
  Plus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MOCK_DEPARTMENTS } from '@/lib/mock-data';
import { Badge } from '@/components/ui/badge';

export default function SuperAdminDepartments() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Multi-Department Control</h2>
          <p className="text-muted-foreground">
            Monitor and manage all administrative units of the municipality.
          </p>
        </div>
        <Button><Plus className="mr-2 h-4 w-4" /> Create New Unit</Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {MOCK_DEPARTMENTS.map((dept) => (
          <Card key={dept.id} className="hover:shadow-md transition-shadow group">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-lg font-bold">{dept.name}</CardTitle>
              <div className="h-10 w-10 bg-primary/10 rounded-lg flex items-center justify-center">
                 <Building2 className="text-primary h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                 <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Head</span>
                    <span className="font-medium">{dept.headName}</span>
                 </div>
                 <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Staff Count</span>
                    <span className="font-medium">12 Active</span>
                 </div>
              </div>

              <div className="pt-4 border-t">
                 <p className="text-xs font-bold text-muted-foreground uppercase mb-2">Primary Categories</p>
                 <div className="flex flex-wrap gap-1">
                    {dept.categories.slice(0, 3).map(cat => (
                      <Badge key={cat} variant="secondary" className="text-[10px]">
                        {cat}
                      </Badge>
                    ))}
                 </div>
              </div>

              <Button variant="ghost" className="w-full mt-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                 Manage Department <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
           <CardTitle>Ward Jurisdiction Mapping</CardTitle>
        </CardHeader>
        <CardContent>
           <div className="aspect-[21/9] bg-muted rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-4">
              <MapPin className="h-12 w-12 text-muted-foreground" />
              <div className="text-center">
                 <p className="font-medium">Geographic Jurisdiction Map</p>
                 <p className="text-sm text-muted-foreground">Visualizing department coverage across 13 wards.</p>
              </div>
              <Button variant="outline" size="sm">Open Map Editor</Button>
           </div>
        </CardContent>
      </Card>
    </div>
  );
}
