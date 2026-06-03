import React, { useState, useEffect } from 'react';
import { X, UserPlus, Save, Building, Mail, MapPin, User } from 'lucide-react';
import { Employee } from '../types';

interface EmployeeFormModalProps {
  isOpen: boolean;
  employee: Employee | null; // null = Add mode, populated = Edit mode
  onClose: () => void;
  onSave: (employeeData: Omit<Employee, 'id'> & { id?: string }) => void;
}

const departments = [
  'Engineering',
  'Product Management',
  'Operations',
  'Finance',
  'Information Technology',
  'Human Resources',
  'Marketing',
  'Sales',
  'Legal',
  'Customer Support'
];

const locations = [
  'San Francisco HQ',
  'New York Hub',
  'London Office',
  'Austin Campus',
  'HQ - Building C (Floor 2)',
  'Remote'
];

export default function EmployeeFormModal({
  isOpen,
  employee,
  onClose,
  onSave
}: EmployeeFormModalProps) {
  const isEditMode = employee !== null;

  const [name, setName] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('San Francisco HQ');
  const [status, setStatus] = useState<'Active' | 'Inactive'>('Active');
  const [role, setRole] = useState<'employee' | 'admin'>('employee');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Populate form when editing
  useEffect(() => {
    if (employee) {
      setName(employee.name);
      setDepartment(employee.department);
      setEmail(employee.email);
      setLocation(employee.location);
      setStatus(employee.status);
      setRole(employee.role || 'employee');
    } else {
      setName('');
      setDepartment('Engineering');
      setEmail('');
      setLocation('San Francisco HQ');
      setStatus('Active');
      setRole('employee');
    }
    setErrors({});
  }, [employee, isOpen]);

  if (!isOpen) return null;

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Full name is required.';
    } else if (name.trim().split(' ').length < 2) {
      newErrors.name = 'Please enter first and last name.';
    }

    if (!email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const employeeData = {
      ...(isEditMode && employee ? { id: employee.id } : {}),
      name: name.trim(),
      department,
      email: email.trim().toLowerCase(),
      location,
      status,
      avatarUrl: isEditMode && employee ? employee.avatarUrl : '',
      role: role,
    };

    onSave(employeeData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-md transition-opacity duration-200"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="bg-[#0f172a]/95 backdrop-blur-2xl rounded-2xl border border-white/10 shadow-2xl max-w-lg w-full z-50 overflow-hidden text-slate-200 animate-fade-in font-sans">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5 backdrop-blur-xl">
          <div className="flex items-center gap-2.5">
            {isEditMode ? (
              <Save className="w-4 h-4 text-indigo-400" />
            ) : (
              <UserPlus className="w-4 h-4 text-indigo-400" />
            )}
            <h2 className="font-display font-semibold text-base text-white">
              {isEditMode ? 'Edit Employee Profile' : 'Register New Employee'}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close employee form"
            onClick={onClose}
            className="text-slate-450 hover:text-white hover:bg-white/10 rounded-full p-1.5 transition-all cursor-pointer active:scale-95"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Name */}
          <div className="space-y-1.5">
            <label htmlFor="emp-name" className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide font-mono">
              Full Name *
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                id="emp-name"
                type="text"
                required
                placeholder="e.g. Jane Smith"
                className={`w-full pl-11 pr-4 py-2.5 text-xs bg-[#1e293b]/50 border rounded-xl text-white placeholder-slate-500 focus:outline-none transition-all ${
                  errors.name ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-indigo-500'
                }`}
                value={name}
                onChange={(e) => { setName(e.target.value); setErrors(prev => ({ ...prev, name: '' })); }}
              />
            </div>
            {errors.name && <p className="text-[10px] text-red-400 font-medium ml-1">{errors.name}</p>}
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label htmlFor="emp-email" className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide font-mono">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                id="emp-email"
                type="email"
                required
                placeholder="e.g. jane.smith@company.com"
                className={`w-full pl-11 pr-4 py-2.5 text-xs bg-[#1e293b]/50 border rounded-xl text-white placeholder-slate-500 focus:outline-none transition-all ${
                  errors.email ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-indigo-500'
                }`}
                value={email}
                onChange={(e) => { setEmail(e.target.value); setErrors(prev => ({ ...prev, email: '' })); }}
              />
            </div>
            {errors.email && <p className="text-[10px] text-red-400 font-medium ml-1">{errors.email}</p>}
          </div>

          {/* Department + Location */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="emp-dept" className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide font-mono">
                Department
              </label>
              <div className="relative">
                <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <select
                  id="emp-dept"
                  className="w-full pl-10 pr-3 py-2.5 text-xs bg-[#1e293b]/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500 cursor-pointer transition-all appearance-none"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                >
                  {departments.map(d => (
                    <option key={d} value={d} className="bg-slate-950 text-white">{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="emp-location" className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide font-mono">
                Location
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <select
                  id="emp-location"
                  className="w-full pl-10 pr-3 py-2.5 text-xs bg-[#1e293b]/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500 cursor-pointer transition-all appearance-none"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                >
                  {locations.map(l => (
                    <option key={l} value={l} className="bg-slate-950 text-white">{l}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Status & Role Toggle */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide font-mono">
                Employment Status
              </label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStatus('Active')}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                    status === 'Active'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25 shadow-sm'
                      : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <span className="flex items-center justify-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${status === 'Active' ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                    Active
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('Inactive')}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                    status === 'Inactive'
                      ? 'bg-red-500/15 text-red-300 border-red-500/25 shadow-sm'
                      : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <span className="flex items-center justify-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${status === 'Inactive' ? 'bg-red-400' : 'bg-slate-500'}`} />
                    Inactive
                  </span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="emp-role" className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide font-mono">
                System Role
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <select
                  id="emp-role"
                  className="w-full pl-10 pr-3 py-2.5 text-xs bg-[#1e293b]/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500 cursor-pointer transition-all appearance-none"
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'employee' | 'admin')}
                >
                  <option value="employee" className="bg-slate-950 text-white">Employee</option>
                  <option value="admin" className="bg-slate-950 text-white">Administrator</option>
                </select>
              </div>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-white/10 hover:bg-white/10 rounded-xl text-xs font-semibold text-slate-350 transition-colors cursor-pointer active:scale-95"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition-all shadow-md shadow-indigo-600/25 flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              {isEditMode ? (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Add Employee</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
