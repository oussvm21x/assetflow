import React, { useState } from 'react';
import { X, Laptop, Smartphone, Monitor, Tablet, CheckCircle, AlertTriangle, ShieldAlert, Sparkles } from 'lucide-react';
import { Asset } from '../types';

interface ReturnConfirmModalProps {
  isOpen: boolean;
  asset: Asset | null;
  onClose: () => void;
  onConfirm: (condition: string, note: string) => void;
}

const conditionOptions = [
  {
    value: 'Excellent',
    label: 'Excellent',
    description: 'Pristine, like-new condition',
    icon: Sparkles,
    colorClasses: 'border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/15 hover:border-emerald-500/50',
    activeClasses: 'border-emerald-400 bg-emerald-500/20 ring-2 ring-emerald-500/30 shadow-lg shadow-emerald-500/10',
    iconColor: 'text-emerald-400',
    dotColor: 'bg-emerald-400',
  },
  {
    value: 'Good',
    label: 'Good',
    description: 'Minor wear, fully functional',
    icon: CheckCircle,
    colorClasses: 'border-blue-500/30 bg-blue-500/5 hover:bg-blue-500/15 hover:border-blue-500/50',
    activeClasses: 'border-blue-400 bg-blue-500/20 ring-2 ring-blue-500/30 shadow-lg shadow-blue-500/10',
    iconColor: 'text-blue-400',
    dotColor: 'bg-blue-400',
  },
  {
    value: 'Fair',
    label: 'Fair',
    description: 'Visible wear, operates normally',
    icon: AlertTriangle,
    colorClasses: 'border-amber-500/30 bg-amber-500/5 hover:bg-amber-500/15 hover:border-amber-500/50',
    activeClasses: 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-500/30 shadow-lg shadow-amber-500/10',
    iconColor: 'text-amber-400',
    dotColor: 'bg-amber-400',
  },
  {
    value: 'Damaged',
    label: 'Damaged',
    description: 'Requires repair or replacement',
    icon: ShieldAlert,
    colorClasses: 'border-red-500/30 bg-red-500/5 hover:bg-red-500/15 hover:border-red-500/50',
    activeClasses: 'border-red-400 bg-red-500/20 ring-2 ring-red-500/30 shadow-lg shadow-red-500/10',
    iconColor: 'text-red-400',
    dotColor: 'bg-red-400',
  },
];

const categoryIcon = (category: string) => {
  switch (category) {
    case 'Laptop': return Laptop;
    case 'Phone': return Smartphone;
    case 'Monitor': return Monitor;
    case 'Tablet': return Tablet;
    default: return Laptop;
  }
};

export default function ReturnConfirmModal({
  isOpen,
  asset,
  onClose,
  onConfirm
}: ReturnConfirmModalProps) {
  const [selectedCondition, setSelectedCondition] = useState('Good');
  const [returnNote, setReturnNote] = useState('');

  if (!isOpen || !asset) return null;

  const DeviceIcon = categoryIcon(asset.category);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(selectedCondition, returnNote);
    setSelectedCondition('Good');
    setReturnNote('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="bg-[#0f172a]/95 backdrop-blur-2xl rounded-2xl border border-white/10 shadow-2xl max-w-lg w-full z-50 overflow-hidden text-slate-200 animate-fade-in font-sans">
        
        {/* Header */}
        <div className="relative px-6 py-5 border-b border-white/10 overflow-hidden">
          {/* Subtle gradient bg */}
          <div className="absolute inset-0 bg-gradient-to-r from-amber-600/10 via-transparent to-indigo-600/10" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                <DeviceIcon className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h2 className="font-display font-bold text-base text-white">
                  Confirm Asset Return
                </h2>
                <p className="text-[10.5px] text-slate-400 font-mono font-medium uppercase tracking-wider mt-0.5">
                  {asset.serialNumber} · {asset.category}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white hover:bg-white/10 rounded-full p-1.5 transition-all cursor-pointer active:scale-95"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Asset info summary */}
          <div className="bg-white/[0.03] rounded-xl p-4 border border-white/5 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-white">{asset.model}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Returning to IT inventory pool
              </p>
            </div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mr-1.5" />
              Currently Assigned
            </span>
          </div>

          {/* Condition selector */}
          <div className="space-y-2.5">
            <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider font-mono">
              Hardware Condition Assessment
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {conditionOptions.map((opt) => {
                const Icon = opt.icon;
                const isActive = selectedCondition === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSelectedCondition(opt.value)}
                    className={`relative flex items-start gap-3 p-3.5 rounded-xl border transition-all duration-200 cursor-pointer text-left ${
                      isActive ? opt.activeClasses : opt.colorClasses
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      isActive ? 'bg-white/10' : 'bg-white/5'
                    }`}>
                      <Icon className={`w-4 h-4 ${opt.iconColor}`} />
                    </div>
                    <div className="min-w-0">
                      <p className={`text-xs font-bold ${isActive ? 'text-white' : 'text-slate-200'}`}>
                        {opt.label}
                      </p>
                      <p className="text-[10px] text-slate-400 leading-snug mt-0.5">
                        {opt.description}
                      </p>
                    </div>
                    {isActive && (
                      <div className={`absolute top-2 right-2 w-2 h-2 rounded-full ${opt.dotColor}`} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Return note */}
          <div className="space-y-1.5">
            <label htmlFor="return-note" className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider font-mono">
              Return Note (Optional)
            </label>
            <textarea
              id="return-note"
              rows={2}
              className="w-full px-3.5 py-2.5 text-xs bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-white/20 focus:bg-white/10 text-white placeholder-slate-500 transition-all resize-none"
              placeholder="Any additional observations about this hardware return..."
              value={returnNote}
              onChange={(e) => setReturnNote(e.target.value)}
            />
          </div>

          {/* Warning for damaged items */}
          {selectedCondition === 'Damaged' && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <p className="text-[11px] text-red-300 leading-relaxed">
                This device will be flagged for maintenance review. The asset status will be set to <strong>In Repair</strong> instead of Available.
              </p>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-white/10 hover:bg-white/10 rounded-xl text-xs font-semibold text-slate-300 transition-colors cursor-pointer active:scale-95"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-lg flex items-center gap-2 cursor-pointer active:scale-95 ${
                selectedCondition === 'Damaged'
                  ? 'bg-red-600 hover:bg-red-500 text-white shadow-red-600/25'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/25'
              }`}
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Confirm Return</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
