import React, { useState, useEffect } from 'react';
import { X, Laptop, Smartphone, Calendar, UserPlus, Search, Monitor, Tablet, ChevronDown, Package } from 'lucide-react';
import { Asset, Employee } from '../types';

interface AssignmentModalProps {
  isOpen: boolean;
  asset: Asset | null;                    // Pre-selected asset (from Dashboard "Assign" button)
  availableAssets: Asset[];               // All available assets for selection (used when asset is null)
  employees: Employee[];
  onClose: () => void;
  onConfirm: (employeeId: string, assetId: string, checkoutDate: string, note: string) => void;
  initialEmployeeId?: string | null;
}

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'Laptop': return <Laptop className="w-4 h-4 text-indigo-400" />;
    case 'Phone': return <Smartphone className="w-4 h-4 text-sky-400" />;
    case 'Monitor': return <Monitor className="w-4 h-4 text-emerald-400" />;
    case 'Tablet': return <Tablet className="w-4 h-4 text-amber-400" />;
    default: return <Package className="w-4 h-4 text-slate-400" />;
  }
};

export default function AssignmentModal({
  isOpen,
  asset,
  availableAssets,
  employees,
  onClose,
  onConfirm,
  initialEmployeeId
}: AssignmentModalProps) {
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(initialEmployeeId || '');
  const [selectedAssetId, setSelectedAssetId] = useState(asset?.id || '');
  const [checkoutDate, setCheckoutDate] = useState(todayStr);
  const [noteStr, setNoteStr] = useState('Device checked out with standard corporate software image.');
  const [deviceSearch, setDeviceSearch] = useState('');
  const [isDeviceDropdownOpen, setIsDeviceDropdownOpen] = useState(false);

  // Whether we are in "pick a device" mode (Employee page flow) or "device locked" mode (Dashboard flow)
  const isDeviceSelectable = !asset;

  // Sync pre-selected employee when prop changes
  useEffect(() => {
    if (initialEmployeeId) {
      setSelectedEmployeeId(initialEmployeeId);
    }
  }, [initialEmployeeId]);

  // Sync pre-selected asset when prop changes
  useEffect(() => {
    if (asset) {
      setSelectedAssetId(asset.id);
    } else {
      setSelectedAssetId('');
    }
  }, [asset]);

  // Reset local state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setDeviceSearch('');
      setIsDeviceDropdownOpen(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Resolve the currently selected asset (either pre-locked or user-picked)
  const resolvedAsset = asset || availableAssets.find(a => a.id === selectedAssetId) || null;

  // Filter available assets for the device picker
  const filteredAvailableAssets = availableAssets.filter(a => {
    if (!deviceSearch) return true;
    const q = deviceSearch.toLowerCase();
    return (
      a.serialNumber.toLowerCase().includes(q) ||
      a.model.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q)
    );
  });

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployeeId) {
      alert('Please select an employee to assign this asset.');
      return;
    }
    if (!selectedAssetId) {
      alert('Please select a device to assign.');
      return;
    }
    onConfirm(selectedEmployeeId, selectedAssetId, checkoutDate, noteStr);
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
            {resolvedAsset
              ? `Assign Asset: ${resolvedAsset.serialNumber}`
              : 'Assign Device to Employee'
            }
          </h2>
          <button 
            type="button"
            aria-label="Close assignment modal"
            onClick={onClose}
            className="text-slate-450 hover:text-white hover:bg-white/10 rounded-full p-1.5 transition-all cursor-pointer active:scale-95"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="p-6 space-y-5">

          {/* Device Selection / Display */}
          {isDeviceSelectable ? (
            /* ── DEVICE PICKER (Employee page flow) ── */
            <div className="space-y-1.5">
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wide font-mono">
                Select Device
              </label>
              <div className="relative">
                {/* Trigger button */}
                <button
                  type="button"
                  onClick={() => setIsDeviceDropdownOpen(!isDeviceDropdownOpen)}
                  className={`w-full flex items-center gap-3 bg-[#1e293b]/50 border rounded-xl py-2.5 px-3.5 text-xs transition-all cursor-pointer text-left ${
                    isDeviceDropdownOpen ? 'border-indigo-500 bg-[#1e293b]/70' : 'border-white/10 hover:border-white/20'
                  } ${!selectedAssetId ? 'text-slate-500' : 'text-white'}`}
                >
                  {resolvedAsset ? (
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                      {getCategoryIcon(resolvedAsset.category)}
                      <div className="flex-1 min-w-0">
                        <span className="font-semibold truncate block">{resolvedAsset.model}</span>
                        <span className="font-mono text-[9px] text-slate-400 uppercase tracking-wider">
                          {resolvedAsset.serialNumber} • {resolvedAsset.category}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <span className="flex-1">Choose a device to assign...</span>
                  )}
                  <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${isDeviceDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown panel */}
                {isDeviceDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#0f172a]/98 backdrop-blur-2xl border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden">
                    {/* Search inside dropdown */}
                    <div className="p-2.5 border-b border-white/10">
                      <div className="relative">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                        <input
                          type="text"
                          autoFocus
                          placeholder="Search by model, serial, or category..."
                          className="w-full pl-8 pr-3 py-2 text-[11px] bg-white/5 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 transition-all"
                          value={deviceSearch}
                          onChange={e => setDeviceSearch(e.target.value)}
                        />
                      </div>
                    </div>

                    {/* Asset list */}
                    <div className="max-h-52 overflow-y-auto overscroll-contain">
                      {filteredAvailableAssets.length === 0 ? (
                        <div className="px-4 py-6 text-center text-[11px] text-slate-500">
                          {deviceSearch
                            ? 'No available devices match your search.'
                            : 'No devices are currently available.'
                          }
                        </div>
                      ) : (
                        filteredAvailableAssets.map(a => {
                          const isSelected = a.id === selectedAssetId;
                          return (
                            <button
                              type="button"
                              key={a.id}
                              onClick={() => {
                                setSelectedAssetId(a.id);
                                setIsDeviceDropdownOpen(false);
                                setDeviceSearch('');
                              }}
                              className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-left text-xs transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-indigo-600/15 border-l-2 border-indigo-500'
                                  : 'hover:bg-white/5 border-l-2 border-transparent'
                              }`}
                            >
                              <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                                {getCategoryIcon(a.category)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className={`font-semibold truncate ${isSelected ? 'text-indigo-200' : 'text-white'}`}>
                                  {a.model}
                                </p>
                                <p className="font-mono text-[9px] text-slate-400 uppercase tracking-wider mt-0.5">
                                  {a.serialNumber} • {a.category}
                                  {a.cost ? ` • $${a.cost.toLocaleString()}` : ''}
                                </p>
                              </div>
                              {isSelected && (
                                <span className="text-[8px] font-bold text-indigo-300 bg-indigo-600/20 px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0">
                                  Selected
                                </span>
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>

                    {/* Footer count */}
                    <div className="px-3.5 py-2 border-t border-white/10 text-[10px] text-slate-500 font-mono">
                      {filteredAvailableAssets.length} available device{filteredAvailableAssets.length !== 1 ? 's' : ''}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : resolvedAsset ? (
            /* ── READ-ONLY ASSET DISPLAY (Dashboard flow) ── */
            <div className="bg-white/5 rounded-xl p-4 border border-white/10 space-y-3">
              <div className="flex items-center gap-2 text-slate-400">
                {getCategoryIcon(resolvedAsset.category)}
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                  Asset Specifications
                </span>
              </div>
              <div className="flex justify-between items-center">
                <div className="text-xs text-slate-300">
                  <span className="font-semibold text-white">Category:</span> {resolvedAsset.category} <br />
                  <span className="font-semibold text-white">Model:</span> {resolvedAsset.model}
                </div>
                <div className="font-mono text-[10px] font-medium text-slate-300 bg-slate-900 border border-white/15 px-2.5 py-1 rounded-lg">
                  Serial: {resolvedAsset.serialNumber}
                </div>
              </div>
            </div>
          ) : null}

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
              disabled={!selectedAssetId}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all shadow-md flex items-center gap-1.5 cursor-pointer active:scale-95 ${
                selectedAssetId
                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/25'
                  : 'bg-slate-700 text-slate-400 cursor-not-allowed shadow-none'
              }`}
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
