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
export type AssetStatus = 'Available' | 'Assigned' | 'In Repair';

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
  note?: string;
  condition?: string; // e.g., "Good Condition"
  handledBy?: string; // e.g. "TechAdmin", "Sarah Connor"
}

export interface TimelineEvent {
  id: string;
  assetId: string;
  type: 'Checkout' | 'Return' | 'Repair';
  timestamp: string; // e.g. "Oct 24, 2025 - 10:14 AM"
  title: string;
  actor: string;
  targetName?: string;
  note: string;
}
