import React, { useState, useEffect } from 'react';
import { Asset, Employee, Assignment, AssetCategory } from '../types';
import { Plus, Search } from 'lucide-react';

interface DashboardPageProps {
  assets: Asset[];
  employees: Employee[];
  assignments: Assignment[];
  onOpenAssignModal: (assetId: string) => void;
  onReturnAsset: (assetId: string) => void;
  onCompleteRepair: (assetId: string) => void;
  onSelectEmployee: (employeeId: string) => void;
  onSelectAsset: (assetId: string) => void;
  onAddNewAsset: (newAsset: Omit<Asset, 'id'>) => void;
  globalSearch?: string;
}

export default function DashboardPage({
  assets,
  employees,
  assignments,
  onOpenAssignModal,
  onReturnAsset,
  onCompleteRepair,
  onSelectEmployee,
  onSelectAsset,
  onAddNewAsset,
  globalSearch
}: DashboardPageProps) {
  const [filterSearch, setFilterSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'' | 'Available' | 'Assigned' | 'InRepair'>('');

  // Sync the header's global search into the local filter
  useEffect(() => {
    if (globalSearch !== undefined) {
      setFilterSearch(globalSearch);
    }
  }, [globalSearch]);
  
  // "Add Asset" modal state
  const [isAddingAsset, setIsAddingAsset] = useState(false);
  const [newSrNo, setNewSrNo] = useState('');
  const [newModel, setNewModel] = useState('');
  const [newCategory, setNewCategory] = useState<AssetCategory>('Laptop');
  const [newCost, setNewCost] = useState('1299');
  const [newVendor, setNewVendor] = useState('Enterprise IT Supplier');

  // Calculates derived KPI numbers safely
  const totalAssetsNum = assets.length;
  
  const availableLaptopsNum = assets.filter(
    (a) => a.category === 'Laptop' && a.status === 'Available'
  ).length;
  
  const assignedDevicesNum = assets.filter(
    (a) => a.status === 'Assigned'
  ).length;
  
  const inRepairDevicesNum = assets.filter(
    (a) => a.status === 'InRepair'
  ).length;

  // Filtered Assets
  const filteredAssets = assets.filter((asset) => {
    const matchesSearch = 
      asset.serialNumber.toLowerCase().includes(filterSearch.toLowerCase()) ||
      asset.model.toLowerCase().includes(filterSearch.toLowerCase()) ||
      asset.category.toLowerCase().includes(filterSearch.toLowerCase());
    
    const matchesStatus = filterStatus === '' || asset.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  // Resolve current active checkout assignment joining relational employee table
  const getAssignee = (assetId: string) => {
    const activeAssignment = assignments.find(
      (asg) => asg.assetId === assetId && asg.returnDate === null
    );
    if (!activeAssignment) return null;
    
    return employees.find((emp) => emp.id === activeAssignment.employeeId);
  };

  const handleCreateAssetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSrNo || !newModel) {
      alert('Please fill out all required fields.');
      return;
    }
    onAddNewAsset({
      serialNumber: newSrNo,
      category: newCategory,
      status: 'Available',
      model: newModel,
      purchaseDate: new Date().toISOString().split('T')[0],
      warrantyExpiration: new Date(new Date().setFullYear(new Date().getFullYear() + 3)).toISOString().split('T')[0],
      cost: parseFloat(newCost) || 0,
      vendor: newVendor
    });
    // Reset form state
    setNewSrNo('');
    setNewModel('');
    setIsAddingAsset(false);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* 1. TOP KPI METRIC ROWS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl border border-white/10 shadow-lg flex flex-col gap-1.5 transition-all hover:bg-white/10 hover:border-white/15 hover:-translate-y-0.5">
          <span className="font-mono text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Assets</span>
          <span className="font-display text-3xl font-extrabold text-white">{totalAssetsNum}</span>
          <span className="text-[10.5px] text-slate-400 font-medium">Categorized HW units</span>
        </div>
        <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl border border-white/10 shadow-lg flex flex-col gap-1.5 transition-all hover:bg-white/10 hover:border-white/15 hover:-translate-y-0.5">
          <span className="font-mono text-[10px] font-bold text-slate-400 uppercase tracking-wider">Available Laptops</span>
          <span className="font-display text-3xl font-extrabold text-indigo-400">{availableLaptopsNum}</span>
          <span className="text-[10.5px] text-indigo-300 font-medium">Ready for deployment</span>
        </div>
        <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl border border-white/10 shadow-lg flex flex-col gap-1.5 transition-all hover:bg-white/10 hover:border-white/15 hover:-translate-y-0.5">
          <span className="font-mono text-[10px] font-bold text-slate-400 uppercase tracking-wider">Assigned Devices</span>
          <span className="font-display text-3xl font-extrabold text-blue-200">{assignedDevicesNum}</span>
          <span className="text-[10.5px] text-emerald-400 font-medium font-semibold">Active checkouts running</span>
        </div>
        <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl border border-white/10 shadow-lg flex flex-col gap-1.5 transition-all hover:bg-white/10 hover:border-white/15 hover:-translate-y-0.5">
          <span className="font-mono text-[10px] font-bold text-slate-400 uppercase tracking-wider">In Repair</span>
          <span className="font-display text-3xl font-extrabold text-amber-400">{inRepairDevicesNum}</span>
          <span className="text-[10.5px] text-amber-300 font-medium">Under active maintenance</span>
        </div>
      </div>

      {/* 2. TABLE CONTROL PANEL */}
      <div className="bg-white/5 backdrop-blur-xl p-4 rounded-2xl border border-white/10 shadow-lg flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
        {/* Search input filtering */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            className="w-full pl-9 pr-4 py-2 border border-white/10 rounded-xl text-xs bg-white/5 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-white/20 focus:bg-white/10 transition-all font-sans"
            placeholder="Search by serial number, category, spec..."
            value={filterSearch}
            onChange={(e) => setFilterSearch(e.target.value)}
          />
        </div>

        {/* Filters and action toggler */}
        <div className="flex items-center gap-3">
          <select
            className="border border-white/10 bg-slate-900/40 hover:bg-white/10 text-xs font-medium text-slate-200 py-2.5 px-3 rounded-xl focus:outline-none focus:border-white/20 transition-colors cursor-pointer"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
          >
            <option value="">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Assigned">Assigned</option>
            <option value="InRepair">In Repair</option>
          </select>

          <button
            onClick={() => setIsAddingAsset(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all shadow-md shadow-indigo-600/20 whitespace-nowrap active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Asset</span>
          </button>
        </div>
      </div>

      {/* 3. MAIN DATA GRID TABLE */}
      <div className="bg-white/3 backdrop-blur-xl rounded-2xl border border-white/10 shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-white/5">
                <th className="px-6 py-4 font-mono text-[10px] text-slate-400 uppercase tracking-wider font-semibold w-24">Asset ID</th>
                <th className="px-6 py-4 font-mono text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Serial Number</th>
                <th className="px-6 py-4 font-mono text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Category</th>
                <th className="px-6 py-4 font-mono text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Status</th>
                <th className="px-6 py-4 font-mono text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Current Assignment</th>
                <th className="px-6 py-4 font-mono text-[10px] text-slate-400 uppercase tracking-wider font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-xs text-slate-400 font-medium">
                    No hardware assets match the search filters. Try clearing constraints.
                  </td>
                </tr>
              ) : (
                filteredAssets.map((asset, index) => {
                  const assignee = getAssignee(asset.id);
                  return (
                    <tr key={asset.id} className="hover:bg-white/5 transition-colors group">
                      {/* Asset ID token */}
                      <td className="px-6 py-4 text-xs font-medium text-slate-400 font-mono">
                        #{String(index + 1).padStart(3, '0')}
                      </td>
                      
                      {/* Serial mono badge */}
                      <td className="px-6 py-4 font-mono text-xs font-semibold text-white">
                        <button 
                          onClick={() => onSelectAsset(asset.id)}
                          className="hover:underline text-indigo-300 hover:text-indigo-200 cursor-pointer text-left font-mono"
                        >
                          {asset.serialNumber}
                        </button>
                        <span className="block text-[10px] text-slate-400 font-sans font-normal mt-0.5">{asset.model}</span>
                      </td>

                      {/* Device category badge */}
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-200 uppercase tracking-wide border border-white/5">
                          {asset.category}
                        </span>
                      </td>

                      {/* Unified Custom Status Badges from screenshot */}
                      <td className="px-6 py-4">
                        {asset.status === 'Available' && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5" />
                            Available
                          </span>
                        )}
                        {asset.status === 'Assigned' && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mr-1.5" />
                            Assigned
                          </span>
                        )}
                        {asset.status === 'InRepair' && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mr-1.5" />
                            In Repair
                          </span>
                        )}
                      </td>

                      {/* Assigned Employee relation */}
                      <td className="px-6 py-4 text-xs font-medium text-slate-200">
                        {assignee ? (
                          <button
                            onClick={() => onSelectEmployee(assignee.id)}
                            className="flex items-center gap-2 hover:text-indigo-300 hover:underline cursor-pointer group/user text-left"
                          >
                            <div className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center font-bold text-slate-300 text-[10px] overflow-hidden border border-white/10">
                              {assignee.avatarUrl ? (
                                <img src={assignee.avatarUrl} alt={assignee.name} className="w-full h-full object-cover" />
                              ) : (
                                assignee.name.split(' ').map(t => t[0]).join('')
                              )}
                            </div>
                            <span>{assignee.name}</span>
                          </button>
                        ) : (
                          <span className="text-slate-500 italic font-mono">—</span>
                        )}
                      </td>

                      {/* Custom context-aware row action triggers */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2 text-xs">
                          <button
                            onClick={() => onSelectAsset(asset.id)}
                            className="px-2.5 py-1 text-[11px] text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg font-semibold cursor-pointer active:scale-95"
                            title="Audit Log"
                          >
                            Timeline
                          </button>
                          
                          {asset.status === 'Available' ? (
                            <button
                              onClick={() => onOpenAssignModal(asset.id)}
                              className="px-2.5 py-1 text-[11px] font-semibold bg-indigo-600 text-white hover:bg-indigo-500 rounded-lg transition-colors cursor-pointer active:scale-95 border border-white/5 shadow-sm shadow-indigo-600/10"
                            >
                              Assign
                            </button>
                          ) : asset.status === 'Assigned' ? (
                            <button
                              onClick={() => onReturnAsset(asset.id)}
                              className="px-2.5 py-1 text-[11px] font-semibold bg-white/10 text-slate-200 hover:bg-white/15 rounded-lg transition-colors cursor-pointer active:scale-95 border border-white/10"
                            >
                              Return
                            </button>
                          ) : (
                            <button
                              onClick={() => onCompleteRepair(asset.id)}
                              className="px-2.5 py-1 text-[11px] font-semibold bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 rounded-lg transition-colors cursor-pointer active:scale-95 border border-amber-500/20"
                            >
                              Complete Repair
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 border-t border-white/10 bg-white/2 flex items-center justify-between font-sans">
          <span className="text-xs text-slate-400">
            Showing {filteredAssets.length} of {assets.length} assets{filterSearch || filterStatus ? ' (filtered)' : ''}
          </span>
        </div>
      </div>

      {/* 4. MODAL DRAWER OVERLAY: ADD NEW ASSET */}
      {isAddingAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={() => setIsAddingAsset(false)} />
          <div className="bg-slate-900/90 backdrop-blur-2xl rounded-2xl border border-white/10 shadow-2xl max-w-md w-full z-50 overflow-hidden text-slate-200 animate-fade-in font-sans">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/[0.03]">
              <h2 className="font-display font-semibold text-sm text-white uppercase tracking-wide">Register New Corporate Asset</h2>
              <button onClick={() => setIsAddingAsset(false)} className="text-slate-400 hover:text-slate-200 cursor-pointer">
                <Plus className="w-5 h-5 rotate-45" />
              </button>
            </div>
            <form onSubmit={handleCreateAssetSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider mb-1">Serial Number *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MAC-10294 or DELL-99231"
                  className="w-full px-3 py-2 border border-white/10 rounded-lg bg-white/5 text-slate-100 text-xs focus:outline-none focus:border-white/25 focus:bg-white/10"
                  value={newSrNo}
                  onChange={(e) => setNewSrNo(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider mb-1">Device Model *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lenovo Thinkpad T14 Gen 4"
                  className="w-full px-3 py-2 border border-white/10 rounded-lg bg-white/5 text-slate-100 text-xs focus:outline-none focus:border-white/25 focus:bg-white/10"
                  value={newModel}
                  onChange={(e) => setNewModel(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider mb-1">Category</label>
                  <select
                    className="w-full px-2 py-2 border border-white/10 rounded-lg bg-slate-800 text-slate-100 text-xs cursor-pointer focus:outline-none"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as AssetCategory)}
                  >
                    <option value="Laptop">Laptop Base</option>
                    <option value="Phone">Smart Phone</option>
                    <option value="Monitor">4K Monitor</option>
                    <option value="Tablet">Tablet Node</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider mb-1">Direct Cost (USD)</label>
                  <input
                    type="number"
                    placeholder="1299"
                    className="w-full px-3 py-2 border border-white/10 rounded-lg bg-white/5 text-slate-100 text-xs focus:outline-none focus:border-white/25 focus:bg-white/10"
                    value={newCost}
                    onChange={(e) => setNewCost(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider mb-1">Vendor Procurement</label>
                <input
                  type="text"
                  placeholder="e.g. CDW Government Store"
                  className="w-full px-3 py-2 border border-white/10 rounded-lg bg-white/5 text-slate-100 text-xs focus:outline-none focus:border-white/25 focus:bg-white/10"
                  value={newVendor}
                  onChange={(e) => setNewVendor(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingAsset(false)}
                  className="px-4 py-2 rounded-lg text-xs border border-white/10 text-slate-400 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-500 text-xs font-semibold rounded-lg shadow-md shadow-indigo-600/20 cursor-pointer"
                >
                  Save Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
