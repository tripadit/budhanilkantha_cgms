'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ComplaintStatus, Priority } from '@/types';

// Fix for default marker icon
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapComplaint {
  id: string;
  trackingNumber: string;
  title: string;
  category: string;
  status: ComplaintStatus;
  priority: Priority;
  latitude: number;
  longitude: number;
  department?: {
    name: string;
  };
}

interface ComplaintMapProps {
  complaints: MapComplaint[];
}

const BUDHANILKANTHA_CENTER: [number, number] = [27.7695, 85.3582];

const getStatusColor = (status: ComplaintStatus) => {
  switch (status) {
    case 'RESOLVED':
    case 'CLOSED':
      return 'bg-green-500';
    case 'IN_PROGRESS':
    case 'ASSIGNED':
      return 'bg-blue-500';
    case 'ESCALATED':
      return 'bg-red-500';
    case 'REJECTED':
      return 'bg-gray-500';
    default:
      return 'bg-yellow-500';
  }
};

export default function ComplaintMap({ complaints }: ComplaintMapProps) {
  return (
    <Card className="h-[calc(100vh-250px)] min-h-[500px] w-full overflow-hidden">
      <CardContent className="p-0 h-full w-full relative z-0">
        <MapContainer 
          center={BUDHANILKANTHA_CENTER} 
          zoom={14} 
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {complaints.map((complaint) => (
            <Marker 
              key={complaint.id} 
              position={[complaint.latitude, complaint.longitude]}
            >
              <Popup>
                <div className="space-y-2 min-w-[200px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-bold text-muted-foreground">
                      {complaint.trackingNumber}
                    </span>
                    <Badge variant="outline" className={getStatusColor(complaint.status) + " text-white border-none h-4 text-[9px]"}>
                      {complaint.status}
                    </Badge>
                  </div>
                  <h4 className="font-bold text-sm leading-tight">{complaint.title}</h4>
                  <div className="grid grid-cols-2 gap-1 text-[11px]">
                    <span className="text-muted-foreground">Category:</span>
                    <span className="font-medium">{complaint.category}</span>
                    <span className="text-muted-foreground">Department:</span>
                    <span className="font-medium">{complaint.department?.name || 'Unassigned'}</span>
                  </div>
                  <div className="pt-2 border-t mt-2">
                    <a 
                      href={`/admin/complaints/${complaint.id}`}
                      className="text-primary hover:underline text-xs font-medium block text-center"
                    >
                      View Details
                    </a>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </CardContent>
    </Card>
  );
}
