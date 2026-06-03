export interface Employee {
  id: string; // e.g., "EMP-10293" or "1"
  name: string;
  department: string;
  email: string;
  avatarUrl?: string;
  location: string;
  status: 'Active' | 'Inactive';
  role?: 'employee' | 'admin';
}

export type AssetCategory = 'Laptop' | 'Phone' | 'Monitor' | 'Tablet';
export type AssetStatus = 'Available' | 'Assigned' | 'InRepair';

export interface Asset {
  id: string; // e.g. "AST-001" or "#001"
  serialNumber: string;
  category: AssetCategory;
  status: AssetStatus;
  model: string;
  purchaseDate: string;
  warrantyExpiration: string;
  cost?: number;
  vendor?: string;
}

export interface Assignment {
  id: string;
  employeeId: string;
  assetId: string;
  checkoutDate: string; // YYYY-MM-DD
  returnDate: string | null; // YYYY-MM-DD or null if currently active
  notes?: string;
  condition?: string; // e.g., "Good Condition"
  handledBy?: string; // e.g. "TechAdmin", "Sarah Connor"
}

export interface TimelineEvent {
  id: string;
  assetId: string;
  eventType: 'Checkout' | 'Return' | 'Repair' | 'Status Change' | 'Note';
  timestamp: string; // YYYY-MM-DD
  title: string;
  actor?: string;
  target?: string; // name of employee etc
  notes?: string;
}
