import React, { useState, useEffect } from 'react';
import { X, Laptop, Smartphone, Calendar, UserPlus, HelpCircle } from 'lucide-react';
import { Asset, Employee } from '../types';

interface AssignmentModalProps {
  isOpen: boolean;
  asset: Asset | null;
  employees: Employee[];
  onClose: () => void;
  onConfirm: (employeeId: string, checkoutDate: string, note: string) => void;
  initialEmployeeId?: string | null;
}

export default function AssignmentModal({
  isOpen,
  asset,
  employees,
  onClose,
  onConfirm,
  initialEmployeeId
}: AssignmentModalProps) {
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(initialEmployeeId || '');
  const [checkoutDate, setCheckoutDate] = useState(todayStr);
  const [noteStr, setNoteStr] = useState('Device checked out with standard corporate software image.');

  // Sync pre-selected employee when prop changes
  useEffect(() => {
    if (initialEmployeeId) {
      setSelectedEmployeeId(initialEmployeeId);
    }
  }, [initialEmployeeId]);

  if (!isOpen || !asset) return null;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployeeId) {
      alert('Please select an employee to assign this asset.');
      return;
    }
    onConfirm(selectedEmployeeId, checkoutDate, noteStr);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-md transition-opacity duration-200" 
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="bg-[#0f172a]/95 backdrop-blur-2xl rounded-2xl border border-white/10 shadow-2xl max-w-lg w-full z-50 overflow-hidden text-slate-200 animate-fade-in font-sans">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5 backdrop-blur-xl">
          <h2 className="font-display font-semibold text-base text-white">
            Assign Asset: {asset.serialNumber}
          </h2>
          <button 
            onClick={onClose}
            className="text-slate-450 hover:text-white hover:bg-white/10 rounded-full p-1.5 transition-all cursor-pointer active:scale-95"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="p-6 space-y-5">
          {/* Read-Only Asset Highlight */}
          <div className="bg-white/5 rounded-xl p-4 border border-white/10 space-y-3">
            <div className="flex items-center gap-2 text-slate-400">
              {asset.category === 'Laptop' ? (
                <Laptop className="w-4 h-4 text-indigo-400" />
              ) : (
                <Smartphone className="w-4 h-4 text-indigo-400" />
              )}
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                Asset Specifications
              </span>
            </div>
            <div className="flex justify-between items-center">
              <div className="text-xs text-slate-300">
                <span className="font-semibold text-white">Category:</span> {asset.category} <br />
                <span className="font-semibold text-white">Model:</span> {asset.model}
              </div>
              <div className="font-mono text-[10px] font-medium text-slate-300 bg-slate-900 border border-white/15 px-2.5 py-1 rounded-lg">
                Serial: {asset.serialNumber}
              </div>
            </div>
          </div>

          {/* Select Assignee */}
          <div className="space-y-1.5">
            <label htmlFor="employee-select" className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide font-mono">
              Assign To
            </label>
            <select
              id="employee-select"
              required
              className="w-full bg-[#1e293b]/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500 py-2.5 px-3.5 text-xs transition-all cursor-pointer"
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
            >
              <option value="" disabled className="bg-slate-950">Select Employee...</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id} className="bg-slate-950 text-white">
                  {emp.name} ({emp.department} • {emp.email})
                </option>
              ))}
            </select>
          </div>

          {/* Date Picker */}
          <div className="space-y-1.5">
            <label htmlFor="checkout-date-picker" className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide font-mono">
              Checkout Date
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                id="checkout-date-picker"
                type="date"
                required
                className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-[#1e293b]/50 border border-white/10 rounded-xl focus:outline-none focus:border-indigo-500 text-white transition-all [&::-webkit-calendar-picker-indicator]:invert"
                value={checkoutDate}
                onChange={(e) => setCheckoutDate(e.target.value)}
              />
            </div>
          </div>

          {/* Checkout Note */}
          <div className="space-y-1.5">
            <label htmlFor="checkout-note" className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide font-mono">
              Timeline Note (Optional)
            </label>
            <input
              id="checkout-note"
              type="text"
              className="w-full px-3.5 py-2.5 text-xs bg-[#1e293b]/50 border border-white/10 rounded-xl focus:outline-none focus:border-indigo-500 text-white transition-all"
              placeholder="e.g. Assigned on software delivery schedule"
              value={noteStr}
              onChange={(e) => setNoteStr(e.target.value)}
            />
          </div>

          {/* Buttons Footer */}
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
              <UserPlus className="w-3.5 h-3.5" />
              <span>Confirm Assignment</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
