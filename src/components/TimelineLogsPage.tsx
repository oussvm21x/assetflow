import React, { useState, useEffect } from 'react';
import { Asset, Employee, Assignment, TimelineEvent } from '../types';
import { Wrench, Undo, CornerDownRight } from 'lucide-react';

interface TimelineLogsPageProps {
  assets: Asset[];
  employees: Employee[];
  assignments: Assignment[];
  timelineEvents: TimelineEvent[];
  selectedAssetId: string | null;
  onPageChange: (page: string) => void;
  onSelectEmployee: (empId: string) => void;
}

export default function TimelineLogsPage({
  assets,
  employees,
  assignments,
  timelineEvents,
  selectedAssetId,
  onPageChange,
  onSelectEmployee
}: TimelineLogsPageProps) {
  // Sync selected asset id or default to first if none linked
  const [activeAssetId, setActiveAssetId] = useState<string>(selectedAssetId || assets[0]?.id || '');

  useEffect(() => {
    if (selectedAssetId) {
      setActiveAssetId(selectedAssetId);
    }
  }, [selectedAssetId]);

  const activeAsset = assets.find((a) => a.id === activeAssetId) || assets[0];

  if (!activeAsset) {
    return (
      <div className="p-8 text-center bg-white border border-slate-200 rounded-xl font-sans">
        <p className="text-slate-500 text-sm">No assets registered in the system. Go back to Assets to add one.</p>
      </div>
    );
  }

  // Resolve current active assignment & employee
  const currentActiveAsg = assignments.find(
    (asg) => asg.assetId === activeAsset.id && asg.returnDate === null
  );

  const currentAssignee = currentActiveAsg
    ? employees.find((emp) => emp.id === currentActiveAsg.employeeId)
    : null;

  // Derive dynamic timeline events compiled from real actions so far,
  // merged with seed events to build a rich audit record.
  const getCombinedTimeline = () => {
    // 1. Get seed events for this asset
    const seedEvents = timelineEvents.filter((evt) => evt.assetId === activeAsset.id);

    // 2. Formulate timeline nodes from real-time root state assignments list as well!
    const activeAndHistoricalAssignments = assignments.filter((asg) => asg.assetId === activeAsset.id);
    
    // We add checkout actions and return actions from state to keep it fully synchronized!
    const dynamicEvents: TimelineEvent[] = [];

    activeAndHistoricalAssignments.forEach((asg) => {
      const emp = employees.find((e) => e.id === asg.employeeId);
      const empName = emp ? emp.name : "Unknown Employee";

      // Insertion of Checkout Event
      dynamicEvents.push({
        id: `asg-out-${asg.id}`,
        assetId: activeAsset.id,
        eventType: 'Checkout',
        timestamp: `${asg.checkoutDate} - 09:00 AM`,
        title: `Asset assigned to ${empName}`,
        actor: asg.handledBy || 'IT Admin',
        target: empName,
        notes: asg.notes || 'Deployed under default hardware release rules.'
      });

      // If already returned, insertion of Return Event
      if (asg.returnDate) {
        dynamicEvents.push({
          id: `asg-ret-${asg.id}`,
          assetId: activeAsset.id,
          eventType: 'Return',
          timestamp: `${asg.returnDate} - 04:30 PM`,
          title: `Returned to IT inventory by ${empName}`,
          actor: 'System Registrar',
          notes: 'Regular checkout duration completed.'
        });
      }
    });

    // Merge both, remove duplicates, and sort chronologically descending (newest on top)
    const combined = [...seedEvents, ...dynamicEvents];
    
    // De-duplicate using custom computed unique keys
    const uniqueMap = new Map<string, TimelineEvent>();
    combined.forEach((item) => {
      const uniqueKey = `${item.eventType}-${item.timestamp}-${item.title}`;
      uniqueMap.set(uniqueKey, item);
    });

    return Array.from(uniqueMap.values()).sort((a, b) => {
      return new Date(b.timestamp.split(' - ')[0]).getTime() - new Date(a.timestamp.split(' - ')[0]).getTime();
    });
  };

  const compiledTimeline = getCombinedTimeline();

  return (
    <div className="space-y-6 font-sans">
      
      {/* HEADER BREADCRUMB */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
          <button 
            onClick={() => onPageChange('assets')}
            className="hover:text-indigo-400 transition-colors cursor-pointer font-semibold"
          >
            Assets
          </button>
          <span>/</span>
          <span className="text-slate-200 font-mono font-bold bg-white/5 px-2 py-0.5 border border-white/10 rounded">
            {activeAsset.serialNumber}
          </span>
        </div>

        {/* Global Asset Link toggler for viewing different audit trails */}
        <div className="flex items-center gap-3">
          <label className="text-xs text-slate-400 font-semibold" htmlFor="asset-audit-selector">
            Audit Trail Target:
          </label>
          <select
            id="asset-audit-selector"
            className="text-xs bg-slate-900 border border-white/10 rounded-xl py-1.5 px-3 focus:outline-none focus:border-white/20 font-medium text-slate-200 cursor-pointer"
            value={activeAssetId}
            onChange={(e) => setActiveAssetId(e.target.value)}
          >
            {assets.map((ast) => (
              <option key={ast.id} value={ast.id}>
                {ast.serialNumber} ({ast.model})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* CORE SPECIFICATIONS CARD & ASSIGNEE META METRICS SPLIT */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* SPECIFICATIONS & METADATA TABLE */}
        <section className="xl:col-span-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="font-display font-bold text-sm text-white uppercase tracking-wide">
              Hardware Asset Specifications
            </h3>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded text-[10px] font-bold bg-indigo-600 border border-white/10 text-white font-mono uppercase">
              {activeAsset.category}
            </span>
          </div>

          <table className="w-full text-xs text-slate-300 font-medium border-collapse">
            <tbody className="divide-y divide-white/5">
              <tr>
                <td className="py-2.5 text-slate-400 font-semibold uppercase tracking-wider text-[10px] font-mono">Device Model</td>
                <td className="py-2.5 text-white font-bold text-right font-display">{activeAsset.model}</td>
              </tr>
              <tr>
                <td className="py-2.5 text-slate-400 font-semibold uppercase tracking-wider text-[10px] font-mono">Serial Number</td>
                <td className="py-2.5 text-white font-mono text-right font-bold">{activeAsset.serialNumber}</td>
              </tr>
              <tr>
                <td className="py-2.5 text-slate-400 font-semibold uppercase tracking-wider text-[10px] font-mono">Purchase Date</td>
                <td className="py-2.5 text-right text-slate-200">{activeAsset.purchaseDate}</td>
              </tr>
              <tr>
                <td className="py-2.5 text-slate-400 font-semibold uppercase tracking-wider text-[10px] font-mono">Warranty Expiration</td>
                <td className="py-2.5 text-right">
                  <span className="text-indigo-300 font-semibold">{activeAsset.warrantyExpiration}</span>
                </td>
              </tr>
              {activeAsset.cost && (
                <tr>
                  <td className="py-2.5 text-slate-400 font-semibold uppercase tracking-wider text-[10px] font-mono">Procurement Cost</td>
                  <td className="py-2.5 text-right font-semibold text-slate-200">
                    ${activeAsset.cost.toLocaleString()} USD
                  </td>
                </tr>
              )}
              {activeAsset.vendor && (
                <tr>
                  <td className="py-2.5 text-slate-400 font-semibold uppercase tracking-wider text-[10px] font-mono">Acquisition Vendor</td>
                  <td className="py-2.5 text-right text-slate-200">{activeAsset.vendor}</td>
                </tr>
              )}
            </tbody>
          </table>
        </section>

        {/* CURRENT ASSIGNEE BLOCK */}
        <section className="xl:col-span-4 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-[11px] uppercase text-slate-400 tracking-wider">
              Current Allocation Node
            </h3>

            {currentAssignee ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-slate-800 border border-white/10 overflow-hidden shrink-0 flex items-center justify-center font-bold text-white">
                    {currentAssignee.avatarUrl ? (
                      <img src={currentAssignee.avatarUrl} alt={currentAssignee.name} className="w-full h-full object-cover" />
                    ) : (
                      currentAssignee.name.split(' ').map(t => t[0]).join('')
                    )}
                  </div>
                  <div>
                    <button 
                      onClick={() => onSelectEmployee(currentAssignee.id)}
                      className="font-display font-bold text-white text-sm block hover:underline hover:text-indigo-400 text-left cursor-pointer"
                    >
                      {currentAssignee.name}
                    </button>
                    <span className="text-[10.5px] text-slate-400 block leading-none mt-1">{currentAssignee.department}</span>
                  </div>
                </div>

                <div className="bg-indigo-500/10 p-3 rounded-xl border border-indigo-500/20 space-y-2">
                  <p className="text-[10.5px] text-indigo-300 leading-normal font-sans">
                    Checked out on <span className="font-bold">{currentActiveAsg?.checkoutDate}</span> by {currentActiveAsg?.handledBy || 'TechAdmin'}
                  </p>
                  <p className="text-[10px] text-slate-400 italic mt-0.5 font-sans">
                    "{currentActiveAsg?.note}"
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center bg-white/[0.02] rounded-2xl border border-white/10 border-dashed space-y-1">
                <p className="text-slate-400 text-xs font-semibold">Not checked out</p>
                <p className="text-[10px] text-slate-500">Currently resting safe in IT main stock storage.</p>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-white/5 mt-4 flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Asset Status:</span>
            {activeAsset.status === 'Available' && (
              <span className="inline-flex items-center px-3 py-0.5 rounded-full text-[10.5px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5" />
                Available In Stock
              </span>
            )}
            {activeAsset.status === 'Assigned' && (
              <span className="inline-flex items-center px-3 py-0.5 rounded-full text-[10.5px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mr-1.5" />
                Assigned
              </span>
            )}
            {activeAsset.status === 'InRepair' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mr-1.5" />
                In Repair
              </span>
            )}
          </div>
        </section>

      </div>

      {/* CHRONOLOGICAL HISTORICAL VERTICAL TIMELINE LAYOUT */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-lg space-y-4">
        <h3 className="font-display font-bold text-sm text-white uppercase tracking-wide border-b border-white/10 pb-3">
          Chronological Audit History Trail
        </h3>

        {compiledTimeline.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500 italic">
            No logged allocation histories or repairs on file for this hardware node.
          </div>
        ) : (
          <div className="relative pl-10 pt-2 space-y-10">
            {/* Visual connector line — gradient */}
            <div className="absolute left-[19px] top-0 bottom-4 w-[2px] bg-gradient-to-b from-indigo-500/20 via-white/5 to-emerald-500/20 rounded-full" />

            {compiledTimeline.map((evt) => {
              const isCheckout = evt.eventType === 'Checkout';
              const isReturn = evt.eventType === 'Return';
              const isRepair = evt.eventType === 'Repair';

              return (
                <div key={evt.id} className="relative group/time flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  
                  {/* Premium action icon node */}
                  <div className={`absolute -left-[40px] w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 group-hover/time:scale-110 group-hover/time:-translate-y-0.5 ${
                    isCheckout 
                      ? 'bg-gradient-to-br from-indigo-500 to-blue-600 shadow-lg shadow-indigo-500/30 ring-4 ring-indigo-500/10' 
                      : isReturn 
                      ? 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/30 ring-4 ring-emerald-500/10' 
                      : 'bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg shadow-amber-500/30 ring-4 ring-amber-500/10'
                  }`}>
                    {isCheckout && <CornerDownRight className="w-4.5 h-4.5 text-white drop-shadow-sm" />}
                    {isReturn && <Undo className="w-4.5 h-4.5 text-white drop-shadow-sm" />}
                    {isRepair && <Wrench className="w-4.5 h-4.5 text-white drop-shadow-sm" />}
                  </div>

                  {/* Main Event Card description */}
                  <div className="flex-1 space-y-1.5 bg-white/[0.02] hover:bg-white/[0.05] rounded-xl p-4 border border-white/5 hover:border-white/10 transition-all duration-200">
                    <p className="font-sans text-[13px] font-bold text-slate-100">
                      {evt.title}
                    </p>
                    <p className="text-[10px] text-slate-400 font-semibold font-mono uppercase tracking-wide flex items-center gap-2">
                      <span>TIMESTAMP: {evt.timestamp}</span>
                      <span className="text-white/15">•</span>
                      <span>BY: {evt.actor || 'System'}</span>
                    </p>
                    {evt.notes && (
                      <p className="text-xs text-slate-300 italic bg-white/5 p-3 rounded-lg border border-white/5 mt-2 max-w-2xl font-sans leading-relaxed">
                        "{evt.notes}"
                      </p>
                    )}
                  </div>

                  {/* Right hand side signature status indicators */}
                  <div className="text-right shrink-0 mt-1">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-bold font-mono tracking-wider uppercase ${
                      isCheckout 
                        ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/20' 
                        : isReturn 
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/20' 
                        : 'bg-amber-500/15 text-amber-300 border border-amber-500/20'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        isCheckout ? 'bg-indigo-400' : isReturn ? 'bg-emerald-400' : 'bg-amber-400'
                      }`} />
                      {evt.eventType}
                    </span>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
