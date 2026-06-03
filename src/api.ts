import { Employee, Asset, Assignment, TimelineEvent } from './types';

const API_BASE_URL = 'http://localhost:5011/api';

const getAuthHeaders = (): HeadersInit => {
  const token = localStorage.getItem('assetflow_auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const api = {
  // Auth
  login: async (credentials: any) => {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    if (!res.ok) throw new Error('Login failed');
    return res.json();
  },

  getCurrentUser: async () => {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch user');
    return res.json();
  },

  // Assets
  getAssets: async (): Promise<Asset[]> => {
    const res = await fetch(`${API_BASE_URL}/assets`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch assets');
    return res.json();
  },
  
  createAsset: async (asset: Omit<Asset, 'id'>): Promise<Asset> => {
    const res = await fetch(`${API_BASE_URL}/assets`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(asset),
    });
    if (!res.ok) throw new Error('Failed to create asset');
    return res.json();
  },

  updateAsset: async (id: string, asset: Partial<Asset>): Promise<Asset> => {
    const res = await fetch(`${API_BASE_URL}/assets/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(asset),
    });
    if (!res.ok) throw new Error('Failed to update asset');
    return res.json();
  },

  // Employees
  getEmployees: async (): Promise<Employee[]> => {
    const res = await fetch(`${API_BASE_URL}/employees`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) {
        if (res.status === 404) return []; // Might return 404 if empty
        throw new Error('Failed to fetch employees');
    }
    return res.json();
  },

  createEmployee: async (employee: Omit<Employee, 'id'>): Promise<Employee> => {
    const res = await fetch(`${API_BASE_URL}/employees`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(employee),
    });
    if (!res.ok) throw new Error('Failed to create employee');
    return res.json();
  },

  updateEmployee: async (id: string, employee: Partial<Employee>): Promise<Employee> => {
    const res = await fetch(`${API_BASE_URL}/employees/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(employee),
    });
    if (!res.ok) throw new Error('Failed to update employee');
    return res.json();
  },

  deleteEmployee: async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE_URL}/employees/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete employee');
  },

  // Assignments
  getAssignments: async (): Promise<Assignment[]> => {
    const res = await fetch(`${API_BASE_URL}/assignments`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch assignments');
    return res.json();
  },

  checkoutAsset: async (employeeId: string, assetId: string, checkoutDate: string, condition: string, notes: string): Promise<Assignment> => {
    const res = await fetch(`${API_BASE_URL}/assignments`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ employeeId, assetId, checkoutDate, condition, notes }),
    });
    if (!res.ok) throw new Error('Failed to checkout asset');
    return res.json();
  },

  returnAsset: async (assignmentId: string, returnDate: string, condition: string, notes: string): Promise<Assignment> => {
    const res = await fetch(`${API_BASE_URL}/assignments/${assignmentId}/return`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ returnDate, condition, notes }),
    });
    if (!res.ok) throw new Error('Failed to return asset');
    return res.json();
  },

  // Timeline
  getTimeline: async (assetId?: string): Promise<TimelineEvent[]> => {
    const url = assetId ? `${API_BASE_URL}/assets/${assetId}/timeline` : `${API_BASE_URL}/timeline`;
    const res = await fetch(url, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch timeline');
    return res.json();
  },

  completeRepair: async (assetId: string): Promise<Asset> => {
    const res = await fetch(`${API_BASE_URL}/assets/${assetId}/repair/complete`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to complete repair');
    return res.json();
  },
};
