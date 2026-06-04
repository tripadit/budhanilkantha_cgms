import { Complaint, User, Department, ActivityLog } from '@/types';
import { subDays, format } from 'date-fns';

export const MOCK_DEPARTMENTS: Department[] = [
  { id: '1', name: 'Roads & Infrastructure', headName: 'Er. Rajesh K.C.', email: 'roads@budhanilkantha.gov.np', phone: '01-4370001', categories: ['Potholes', 'Drainage', 'Street Lights'] },
  { id: '2', name: 'Waste Management', headName: 'Sita Devi', email: 'waste@budhanilkantha.gov.np', phone: '01-4370002', categories: ['Garbage Collection', 'Illegal Dumping'] },
  { id: '3', name: 'Water & Sanitation', headName: 'Ram Bahadur', email: 'water@budhanilkantha.gov.np', phone: '01-4370003', categories: ['Water Supply', 'Sewage Leak'] },
  { id: '4', name: 'Public Health', headName: 'Dr. Sunita Sharma', email: 'health@budhanilkantha.gov.np', phone: '01-4370004', categories: ['Stray Animals', 'Clinic Services'] },
];

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Adit Tripathi', email: 'adit@example.com', role: 'CITIZEN', mobile: '9841234567', ward: 3 },
  { id: 'u2', name: 'Admin User', email: 'admin@budhanilkantha.gov.np', role: 'ADMIN', mobile: '9801234567' },
  { id: 'u3', name: 'Officer Ram', email: 'ram@budhanilkantha.gov.np', role: 'OFFICER', mobile: '9811234567', departmentId: '1' },
];

export const MOCK_COMPLAINTS: Complaint[] = [];
