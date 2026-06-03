import { Employee, Asset, Assignment, TimelineEvent } from './types';

export const initialEmployees: Employee[] = [
  {
    id: "EMP-100",
    name: "Sarah Jenkins",
    department: "Engineering",
    email: "sarah.j@company.com",
    avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAty9s293d1DLP9zmNL5bdDdeZ3iD4FkeIwT0DP9niv6U4gni8QF1ZXrP6Evjm6Vms--ZBHmEcUgtRqoIceRgkCZh2atDHNk7ywf2r_NCCkcfvPwbEH0DOHomxdpxUvTYWtqN1dbe77QNWQ68fwQujJECO1jcvM02Z8xm7fHAh69SmylwEHWSCYSxHgUicZQjv7WU7toIu7mVxVajKnqWLJ-BHnpZJzMTO9yX3ltCwOYY4Xq4f-HC0Jq0FIcML7ZJuw-WN7q6Hwq34",
    location: "San Francisco HQ",
    status: "Active"
  },
  {
    id: "EMP-101",
    name: "John Doe",
    department: "Product Management",
    email: "john.doe@company.com",
    avatarUrl: "",
    location: "New York Hub",
    status: "Active"
  },
  {
    id: "EMP-102",
    name: "Alex Mercer",
    department: "Operations",
    email: "alex.m@company.com",
    avatarUrl: "",
    location: "London Office",
    status: "Active"
  },
  {
    id: "EMP-103",
    name: "Maria Garcia",
    department: "Finance",
    email: "maria.g@company.com",
    avatarUrl: "",
    location: "Austin Campus",
    status: "Active"
  },
  {
    id: "EMP-104",
    name: "David Chen",
    department: "Information Technology",
    email: "david.chen@assetflow.corp",
    avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuB7KqqRae1ipp-Omr5IeY0bkqwrbjqjREbRMGWbprR122Dz7ZlxXxkoxU7Y1cmr4TLj843MEdFUyEwSkZBDX5Irm9qDwUROHFJGZItdXgvLYHcp3JFs22aO5kHx9Zl3-6wf5rN-YRDyZrnzJuRQjODfnezW0gRKflsHpGouOim7_6WKQ1R6uXM_wsYtiQeZMU59E6NH91MEx_6TgLzBiIl7bzJYKE6RlyBXb8-HcQWCYAdTFio8Nn770ZUTl70nqvkWnhB91Yas1xc",
    location: "HQ - Building C (Floor 2)",
    status: "Active",
    role: "admin"
  }
];

export const initialAssets: Asset[] = [
  {
    id: "AST-001",
    serialNumber: "MAC-10293",
    category: "Laptop",
    status: "Assigned",
    model: "MacBook Pro 16\" (M2 Max)",
    purchaseDate: "2025-01-15",
    warrantyExpiration: "2028-01-14",
    cost: 3299,
    vendor: "Apple Business Store"
  },
  {
    id: "AST-002",
    serialNumber: "DELL-58291",
    category: "Laptop",
    status: "Available",
    model: "Dell Latitude 5440",
    purchaseDate: "2025-02-10",
    warrantyExpiration: "2028-02-09",
    cost: 1499,
    vendor: "Dell Direct"
  },
  {
    id: "AST-003",
    serialNumber: "IPH-99201",
    category: "Phone",
    status: "InRepair",
    model: "iPhone 15 Pro Max 256GB",
    purchaseDate: "2024-11-20",
    warrantyExpiration: "2026-11-19",
    cost: 1199,
    vendor: "Verizon Business"
  },
  {
    id: "AST-004",
    serialNumber: "MAC-44291",
    category: "Laptop",
    status: "Assigned",
    model: "MacBook Pro 16\" M3 Max",
    purchaseDate: "2025-03-01",
    warrantyExpiration: "2028-03-01",
    cost: 3499,
    vendor: "Apple Enterprise"
  },
  {
    id: "AST-005",
    serialNumber: "IPH-90122",
    category: "Phone",
    status: "Assigned",
    model: "iPhone 15 Pro",
    purchaseDate: "2024-10-05",
    warrantyExpiration: "2026-10-04",
    cost: 999,
    vendor: "Verizon Business"
  },
  {
    id: "AST-006",
    serialNumber: "MON-40012",
    category: "Monitor",
    status: "Available",
    model: "Dell UltraSharp 32\" 4K",
    purchaseDate: "2024-06-15",
    warrantyExpiration: "2027-06-14",
    cost: 899,
    vendor: "CDW"
  }
];

export const initialAssignments: Assignment[] = [
  // MAC-10293 currently checked out to John Doe
  {
    id: "ASG-001",
    employeeId: "EMP-101", // John Doe
    assetId: "AST-001", // MAC-10293
    checkoutDate: "2025-10-24",
    returnDate: null,
    notes: "Device deployed with standard engineering software image.",
    condition: "Excellent",
    handledBy: "TechAdmin"
  },
  // MAC-44291 currently checked out to Sarah Jenkins
  {
    id: "ASG-002",
    employeeId: "EMP-100", // Sarah Jenkins
    assetId: "AST-004", // MAC-44291
    checkoutDate: "2026-04-14", // Checked out 45 days before "today" of May 29, 2026
    returnDate: null,
    notes: "Primary workstation",
    condition: "Good Condition",
    handledBy: "Sarah Connor"
  },
  // IPH-90122 currently checked out to Sarah Jenkins
  {
    id: "ASG-003",
    employeeId: "EMP-100", // Sarah Jenkins
    assetId: "AST-005", // IPH-90122
    checkoutDate: "2026-05-17", // Checked out 12 days before May 29, 2026
    returnDate: null,
    notes: "Corporate line",
    condition: "Good Condition",
    handledBy: "Sarah Connor"
  },
  // iPad Historical Assignment for Sarah Jenkins
  {
    id: "ASG-004",
    employeeId: "EMP-100",
    assetId: "AST-006", // we can simulate iPad ID
    checkoutDate: "2024-02-10",
    returnDate: "2024-09-15",
    notes: "Returned on schedule",
    condition: "Returned in perfect shape",
    handledBy: "TechAdmin"
  }
];

// Historical activity trail for visual timeline
export const initialTimelineEvents: TimelineEvent[] = [
  {
    id: "EVT-001",
    assetId: "AST-001", // MAC-10293
    eventType: "Checkout",
    timestamp: "Oct 24, 2025 - 10:14 AM",
    title: "Asset checked out to John Doe by TechAdmin",
    actor: "TechAdmin",
    target: "John Doe",
    notes: "Device deployed with standard engineering software image."
  },
  {
    id: "EVT-002",
    assetId: "AST-001", // MAC-10293
    eventType: "Return",
    timestamp: "Sep 12, 2025 - 02:30 PM",
    title: "Return to Inventory by Sarah Jenkins",
    actor: "Sarah Jenkins",
    notes: "Regular hardware upgrade cycle."
  },
  {
    id: "EVT-003",
    assetId: "AST-001", // MAC-10293
    eventType: "Repair",
    timestamp: "Aug 05, 2025 - 09:00 AM",
    title: "Sent for Repair",
    actor: "Hardware Lab",
    notes: "Screen flickering reported."
  }
];

// Calculation utility for Days Checked Out based on given "Current local time" environment metadata
// environment metadata: "The current local time is: 2026-05-29T14:08:51Z."
export function calculateDaysBetween(startDateStr: string, endDateStr?: string | null): number {
  const start = new Date(startDateStr);
  const end = endDateStr ? new Date(endDateStr) : new Date();
  
  // Set times to midnight to calculate pure day differences
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}
