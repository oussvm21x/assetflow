import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, X, LogOut, ShieldCheck, ChevronDown } from 'lucide-react';
import { Employee } from '../types';

interface HeaderProps {
  searchTerm: string;
  onSearchChange: (val: string) => void;
  title: string;
  activeUser: Employee;
  onLogout: () => void;
}

export default function Header({ searchTerm, onSearchChange, title, activeUser, onLogout }: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [dismissedIds, setDismissedIds] = useState<number[]>([]);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const allNotifications = [
    { id: 1, text: "Asset MAC-10293 warranty expires soon", type: "warning" },
    { id: 2, text: "Sarah Jenkins returned iPad Air perfectly", type: "info" }
  ];

  const mockNotifications = allNotifications.filter(n => !dismissedIds.includes(n.id));

  // Close user menu on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="fixed top-0 right-0 h-16 left-64 bg-white/2 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-8 z-20 shadow-xs">
      {/* Title & Unified Search Bar */}
      <div className="flex items-center gap-8 flex-1">
        <h2 className="font-display font-semibold text-lg text-white tracking-tight">{title}</h2>
        
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            className="w-full pl-10 pr-4 py-1.5 text-xs bg-white/5 border border-white/10 rounded-full focus:outline-none focus:ring-1 focus:ring-indigo-500/40 focus:border-indigo-500 text-slate-200 placeholder-slate-500 transition-all font-sans"
            placeholder="Search assets, IDs, or assignments..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>

      {/* Action Widgets */}
      <div className="flex items-center gap-4">
        {/* Notification Panel toggler */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="text-slate-300 hover:bg-white/5 rounded-full p-2.5 transition-all cursor-pointer relative active:scale-95"
          >
            <Bell className="w-4 h-4" />
            {mockNotifications.length > 0 && <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-amber-500 rounded-full border border-slate-900"></span>}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl py-2 z-40 animate-fade-in font-sans">
              <div className="px-4 py-2 border-b border-white/15 flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase tracking-wider">Alert Center</span>
                <span className="text-[10px] bg-amber-500/10 text-amber-300 px-1.5 py-0.5 rounded font-mono font-bold border border-amber-500/20">{mockNotifications.length} Alert{mockNotifications.length !== 1 ? 's' : ''}</span>
              </div>
              <div className="divide-y divide-white/5">
                {mockNotifications.length === 0 ? (
                  <div className="p-4 text-xs text-slate-500 text-center">No active alerts.</div>
                ) : (
                  mockNotifications.map((notif) => (
                    <div key={notif.id} className="p-3 text-xs text-slate-300 hover:bg-white/5 transition-colors flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium text-slate-100">{notif.text}</p>
                        <span className="text-[10px] text-slate-500 mt-1 block">Just now • System Audit</span>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); setDismissedIds(prev => [...prev, notif.id]); }}
                        className="text-slate-500 hover:text-slate-300 shrink-0 mt-0.5 cursor-pointer"
                        title="Dismiss"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile Block with Dropdown */}
        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-3 pl-2 border-l border-white/10 cursor-pointer hover:bg-white/5 rounded-r-xl pr-2 py-1.5 transition-all active:scale-[0.98]"
          >
            <div className="text-right">
              <div className="flex items-center gap-1.5 justify-end">
                <p className="text-xs font-semibold text-white leading-none">{activeUser.name}</p>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-indigo-600/20 border border-indigo-500/20">
                  <ShieldCheck className="w-2.5 h-2.5 text-indigo-400" />
                  <span className="text-[8px] font-bold text-indigo-300 uppercase tracking-wider">Admin</span>
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium font-mono leading-none mt-1 uppercase tracking-wide">
                {activeUser.department}
              </p>
            </div>
            <div className="w-9 h-9 rounded-full border border-white/20 bg-slate-800 overflow-hidden flex items-center justify-center font-bold text-white text-xs shadow-xs">
              {activeUser.avatarUrl ? (
                <img src={activeUser.avatarUrl} alt={activeUser.name} className="w-full h-full object-cover" />
              ) : (
                activeUser.name.split(' ').map(token => token[0]).join('')
              )}
            </div>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
          </button>

          {/* User Dropdown */}
          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl z-40 animate-fade-in font-sans overflow-hidden">
              {/* User Info */}
              <div className="px-4 py-3 border-b border-white/10 bg-white/[0.03]">
                <p className="text-xs font-semibold text-white">{activeUser.name}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{activeUser.email}</p>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span className="text-[8px] font-bold text-emerald-300 uppercase tracking-wider">Online</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20">
                    <ShieldCheck className="w-2.5 h-2.5 text-indigo-400" />
                    <span className="text-[8px] font-bold text-indigo-300 uppercase tracking-wider">Administrator</span>
                  </span>
                </div>
              </div>

              {/* Logout Action */}
              <div className="p-1.5">
                <button
                  onClick={() => {
                    setShowUserMenu(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-red-400 hover:bg-red-500/10 hover:text-red-300 text-xs font-medium transition-all cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

