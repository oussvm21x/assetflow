import React, { useState, useEffect } from 'react';
import { Employee, Asset, Assignment } from '../types';
import { calculateDaysBetween } from '../mockData';
import { Mail, MapPin, Building, Smartphone, Laptop } from 'lucide-react';

interface EmployeePageProps {
  employees: Employee[];
  assets: Asset[];
  assignments: Assignment[];
  onReturnAsset: (assetId: string) => void;
  onSelectAsset: (assetId: string) => void;
  onOpenAssignModalForEmployee: (employeeId: string) => void;
  initialSelectedEmpId?: string | null;
}

export default function EmployeePage({
  employees,
  assets,
  assignments,
  onReturnAsset,
  onSelectAsset,
  onOpenAssignModalForEmployee,
  initialSelectedEmpId
}: EmployeePageProps) {
  // Allow toggling between loaded personnel for rich interaction
  const [selectedEmpId, setSelectedEmpId] = useState<string>(initialSelectedEmpId || employees[0]?.id || '');

  // Sync when deep-linked from another page
  useEffect(() => {
    if (initialSelectedEmpId) {
      setSelectedEmpId(initialSelectedEmpId);
    }
  }, [initialSelectedEmpId]);

  const activeEmployee = employees.find((e) => e.id === selectedEmpId) || employees[0];

  if (!activeEmployee) {
    return (
      <div className="p-8 text-center bg-white border border-slate-200 rounded-xl font-sans">
        <p className="text-slate-500 text-sm">No employees loaded in database.</p>
      </div>
    );
  }

  // Derived checkouts for active user
  const employeeActiveAssignments = assignments.filter(
    (asg) => asg.employeeId === activeEmployee.id && asg.returnDate === null
  );

  const employeeReturnedAssignments = assignments.filter(
    (asg) => asg.employeeId === activeEmployee.id && asg.returnDate !== null
  );

  // Join assets to assignments
  const activeAssetsWithDetails = employeeActiveAssignments.map((asg) => {
    const asset = assets.find((a) => a.id === asg.assetId);
    return {
      assignment: asg,
      asset: asset || {
        id: asg.assetId,
        serialNumber: 'UNKNOWN',
        category: 'Laptop' as const,
        status: 'Assigned' as const,
        model: 'Legacy Hardware Unit',
        purchaseDate: 'N/A',
        warrantyExpiration: 'N/A'
      }
    };
  });

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 font-sans">
      
      {/* LEFT COLUMN: Mini selector list of all corporate personnel */}
      <div className="xl:col-span-3 bg-white/5 backdrop-blur-xl p-4 rounded-2xl border border-white/10 shadow-lg h-fit space-y-3">
        <h3 className="font-mono text-[10px] font-bold text-indigo-400 uppercase tracking-wider block mb-2 px-1">
          Select Employee Record
        </h3>
        <div className="space-y-1.5">
          {employees.map((emp) => {
            const isSelected = emp.id === activeEmployee.id;
            const empActiveCheckingCount = assignments.filter(
              (asg) => asg.employeeId === emp.id && asg.returnDate === null
            ).length;

            return (
              <button
                key={emp.id}
                onClick={() => setSelectedEmpId(emp.id)}
                className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left text-xs transition-all cursor-pointer ${
                  isSelected 
                    ? 'bg-indigo-600/20 text-white font-semibold border border-indigo-500/20 shadow-sm' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[10px] border shrink-0 overflow-hidden ${
                  isSelected ? 'bg-slate-950 border-indigo-500/20 text-indigo-300' : 'bg-slate-800/80 border-white/10 text-slate-350'
                }`}>
                  {emp.avatarUrl ? (
                    <img src={emp.avatarUrl} alt={emp.name} className="w-full h-full object-cover rounded-full" />
                  ) : (
                    emp.name.split(' ').map(t => t[0]).join('')
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate leading-none">{emp.name}</p>
                  <p className={`text-[9.5px] truncate mt-1 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                    {emp.department}
                  </p>
                </div>
                {empActiveCheckingCount > 0 && (
                  <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-mono font-bold leading-none shrink-0 ${
                    isSelected ? 'bg-indigo-600/40 text-indigo-100 border border-indigo-500/25' : 'bg-white/10 text-slate-300 border border-white/5'
                  }`}>
                    {empActiveCheckingCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* CENTER & RIGHT COLUMN: Main PROFILE detail grids */}
      <div className="xl:col-span-9 space-y-6">
        
        {/* EMPLOYEE PROFILE HEADER PANEL */}
        <section className="p-6 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-lg flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-slate-800 border border-white/10 overflow-hidden shrink-0 flex items-center justify-center text-slate-300 font-extrabold text-2xl shadow-sm">
            {activeEmployee.avatarUrl ? (
              <img src={activeEmployee.avatarUrl} alt={activeEmployee.name} className="w-full h-full object-cover" />
            ) : (
              activeEmployee.name.split(' ').map(token => token[0]).join('')
            )}
          </div>
          
          <div className="flex-1 w-full space-y-3">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <h1 className="font-display font-bold text-xl text-white tracking-tight leading-tight">
                  {activeEmployee.name}
                </h1>
                
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 mt-1">
                  <span className="flex items-center gap-1">
                    <Building className="w-3.5 h-3.5 text-slate-500" /> {activeEmployee.department}
                  </span>
                  <span className="hidden sm:inline text-slate-700">•</span>
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-slate-500" /> {activeEmployee.email}
                  </span>
                  <span className="hidden sm:inline text-slate-700">•</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" /> {activeEmployee.location}
                  </span>
                </div>
              </div>

              {/* Action */}
              <button 
                onClick={() => onOpenAssignModalForEmployee(activeEmployee.id)}
                className="px-3.5 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all active:scale-95 shadow-md shadow-indigo-600/20 cursor-pointer whitespace-nowrap"
              >
                + Assign New Device
              </button>
            </div>

            {/* Profile Statistics Badges from Mockups */}
            <div className="flex gap-4 pt-1">
              <div className="px-3.5 py-1.5 bg-white/5 border border-white/10 rounded-xl flex items-center gap-3">
                <div className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400 leading-none">
                  Total Active Assets
                </div>
                <div className="text-sm font-bold text-white leading-none">
                  {employeeActiveAssignments.length}
                </div>
              </div>
              <div className="px-3.5 py-1.5 bg-white/5 border border-white/10 rounded-xl flex items-center gap-3">
                <div className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400 leading-none">
                  Employment Status
                </div>
                <span className="inline-flex items-center text-emerald-300 text-xs font-semibold leading-none">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5" />
                  {activeEmployee.status}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* RECT SPLIT: Currently Checkout Laptops vs Assignment Logs History */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Currently checked out section */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-display font-semibold text-sm text-white border-b border-white/10 pb-2">
              Currently Assigned Equipment
            </h3>

            {activeAssetsWithDetails.length === 0 ? (
              <div className="p-12 text-center bg-white/[0.03] backdrop-blur-xl border border-white/10 border-dashed rounded-2xl space-y-2">
                <p className="text-slate-400 text-xs font-medium">This employee has no active equipment checkouts.</p>
                <button
                  onClick={() => onOpenAssignModalForEmployee(activeEmployee.id)}
                  className="inline-flex text-xs text-indigo-400 hover:text-indigo-300 font-bold cursor-pointer"
                >
                  Checkout an asset now
                </button>
              </div>
            ) : (
              activeAssetsWithDetails.map(({ assignment, asset }) => {
                const daysOut = calculateDaysBetween(assignment.checkoutDate);
                return (
                  <div 
                    key={assignment.id} 
                    className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 hover:bg-white/10 hover:border-white/15 transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-md"
                  >
                    <div className="flex items-start gap-4">
                      {/* Graphics box */}
                      <div className="w-12 h-12 bg-slate-800/80 rounded-xl flex items-center justify-center border border-white/10 shrink-0">
                        {asset.category === 'Laptop' ? (
                          <Laptop className="w-5 h-5 text-indigo-400" />
                        ) : (
                          <Smartphone className="w-5 h-5 text-indigo-400" />
                        )}
                      </div>
                      
                      <div className="space-y-1.5">
                        <button
                          onClick={() => onSelectAsset(asset.id)}
                          className="font-display font-bold text-sm text-white hover:text-indigo-300 hover:underline text-left cursor-pointer"
                        >
                          {asset.model}
                        </button>
                        <p className="font-mono text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-none">
                          SERIAL: {asset.serialNumber}
                        </p>
                        
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300 border border-white/5">
                            Checked out {daysOut} Days
                          </span>
                          {assignment.condition && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/20">
                              {assignment.condition}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => onReturnAsset(asset.id)}
                      className="w-full sm:w-auto px-4 py-2 border border-white/10 hover:bg-white/10 hover:border-white/15 font-semibold text-xs text-slate-200 rounded-xl transition-all cursor-pointer text-center active:scale-95"
                    >
                      Return to Inventory
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* RIGHT: Historical logs list */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="font-display font-semibold text-sm text-white border-b border-white/10 pb-2">
              Assignment History
            </h3>

            {employeeReturnedAssignments.length === 0 ? (
              <div className="p-8 text-center bg-white/[0.03] border border-white/10 border-dashed rounded-2xl">
                <p className="text-slate-500 text-xs font-medium">No returned history trail exists.</p>
              </div>
            ) : (
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-md p-5">
                <div className="relative pl-6 border-l-2 border-white/10 space-y-6">
                  {employeeReturnedAssignments.map((asg) => {
                    const asset = assets.find((a) => a.id === asg.assetId);
                    return (
                      <div key={asg.id} className="relative">
                        {/* Circle dot marker */}
                        <div className="absolute -left-[32px] bg-slate-900 border-2 border-indigo-500 rounded-full w-3.5 h-3.5 mt-0.5 shadow-sm" />
                        <div>
                          <p className="text-xs font-bold text-slate-200">
                            {asset?.model || 'Device Node'}
                          </p>
                          <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mt-0.5">
                            RETURNED • {asset?.serialNumber || 'AST-N/A'}
                          </p>
                          <p className="text-[10.5px] text-slate-400 mt-1 flex items-center gap-1 leading-none font-sans">
                            Used {calculateDaysBetween(asg.checkoutDate, asg.returnDate)} days, return check on {asg.returnDate}
                          </p>
                          {asg.note && (
                            <p className="text-[10px] text-slate-500 italic mt-1 font-sans">
                              "{asg.note}"
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
