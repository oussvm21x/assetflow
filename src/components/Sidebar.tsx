import React from 'react';
import { Package, Users, History, Settings, HelpCircle, LogOut } from 'lucide-react';

interface SidebarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
}

export default function Sidebar({ currentPage, onPageChange }: SidebarProps) {
  const navItems = [
    { id: 'assets', label: 'Assets', icon: Package },
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'logs', label: 'Activity Logs', icon: History },
  ];

  return (
    <aside className="w-64 h-screen fixed left-0 top-0 bg-white/5 backdrop-blur-xl border-r border-white/10 flex flex-col py-6 z-30 font-sans select-none">
      {/* Brand Header */}
      <div className="px-6 mb-8 flex items-center gap-3">
        <div className="w-9 h-9 text-white bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-xl shadow-lg shadow-indigo-500/20 border border-white/10">
          AF
        </div>
        <div>
          <h1 className="font-display font-bold text-lg text-white tracking-tight leading-none">AssetFlow</h1>
          <p className="font-mono text-[10px] text-slate-400 font-medium uppercase mt-0.5 tracking-wider">Enterprise ITAM</p>
        </div>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 px-4 space-y-2">
        <span className="px-3 text-[10px] uppercase tracking-wider font-semibold text-slate-500 mt-2 block mb-2 font-mono">
          Management
        </span>
        
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id || (item.id === 'assets' && currentPage === 'asset-details');
          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-sans text-sm transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-white/10 text-white border border-white/10 font-semibold shadow-sm'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer Controls */}
      <div className="px-4 mt-auto pt-6 border-t border-white/5 space-y-1">
        <div className="p-4 bg-gradient-to-br from-indigo-600/30 to-blue-600/30 rounded-2xl border border-white/10 mb-2">
          <p className="text-[10px] text-indigo-200 font-semibold uppercase tracking-wider mb-1">Audit Status</p>
          <p className="text-xs text-white">Next Q3 check in 14 days.</p>
        </div>

        <button
          onClick={() => alert('Support module is currently offline. Please contact internal IT administrators.')}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-slate-400 hover:bg-white/5 hover:text-slate-200 text-xs font-medium transition-all cursor-pointer"
        >
          <HelpCircle className="w-4 h-4 text-slate-400" />
          <span>Help &amp; Support</span>
        </button>
        <button
          onClick={() => alert('Demonstration mode. Cannot logout.')}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 text-xs font-medium transition-all cursor-pointer"
        >
          <LogOut className="w-4 h-4 text-red-400" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
