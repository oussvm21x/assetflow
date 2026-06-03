import React, { useState, useEffect } from 'react';
import { Employee, Asset, Assignment } from '../types';
import { calculateDaysBetween } from '../mockData';
import { Mail, MapPin, Building, Smartphone, Laptop, Pencil, Trash2, UserPlus, AlertCircle } from 'lucide-react';

interface EmployeePageProps {
  employees: Employee[];
  assets: Asset[];
  assignments: Assignment[];
  onReturnAsset: (assetId: string) => void;
  onSelectAsset: (assetId: string) => void;
  onOpenAssignModalForEmployee: (employeeId: string) => void;
  initialSelectedEmpId?: string | null;
  onAddEmployee: () => void;
  onEditEmployee: (employee: Employee) => void;
  onDeleteEmployee: (employeeId: string) => void;
}

export default function EmployeePage({
  employees,
  assets,
  assignments,
  onReturnAsset,
  onSelectAsset,
  onOpenAssignModalForEmployee,
  initialSelectedEmpId,
  onAddEmployee,
  onEditEmployee,
  onDeleteEmployee
}: EmployeePageProps) {
  // Allow toggling between loaded personnel for rich interaction
  const [selectedEmpId, setSelectedEmpId] = useState<string>(initialSelectedEmpId || employees[0]?.id || '');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Sync when deep-linked from another page
  useEffect(() => {
    if (initialSelectedEmpId) {
      setSelectedEmpId(initialSelectedEmpId);
    }
  }, [initialSelectedEmpId]);

  const activeEmployee = employees.find((e) => e.id === selectedEmpId) || employees[0];

  if (!activeEmployee) {
    return (
      <div className="p-12 text-center bg-white/5 border border-white/10 rounded-2xl font-sans space-y-4">
        <p className="text-slate-400 text-sm font-medium">No employees loaded in database.</p>
        <button
          onClick={onAddEmployee}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition-all cursor-pointer shadow-md shadow-indigo-600/20"
        >
          <UserPlus className="w-3.5 h-3.5" />
          Register First Employee
        </button>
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

  const hasActiveCheckouts = employeeActiveAssignments.length > 0;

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

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    onDeleteEmployee(activeEmployee.id);
    setShowDeleteConfirm(false);
    // Select next available employee
    const remaining = employees.filter(e => e.id !== activeEmployee.id);
    if (remaining.length > 0) {
      setSelectedEmpId(remaining[0].id);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 font-sans">
      
      {/* LEFT COLUMN: Mini selector list of all corporate personnel */}
      <div className="xl:col-span-3 bg-white/5 backdrop-blur-xl p-4 rounded-2xl border border-white/10 shadow-lg h-fit space-y-3">
        <div className="flex items-center justify-between mb-2 px-1">
          <h3 className="font-mono text-[10px] font-bold text-indigo-400 uppercase tracking-wider block">
            Employee Records
          </h3>
          <button
            onClick={onAddEmployee}
            title="Add New Employee"
            className="p-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 hover:text-indigo-200 border border-indigo-500/20 transition-all cursor-pointer active:scale-95"
          >
            <UserPlus className="w-3.5 h-3.5" />
          </button>
        </div>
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
                <div className="flex items-center gap-1.5 shrink-0">
                  {emp.status === 'Inactive' && (
                    <span className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-red-500/10 text-red-400 border border-red-500/15 leading-none">
                      OFF
                    </span>
                  )}
                  {empActiveCheckingCount > 0 && (
                    <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-mono font-bold leading-none shrink-0 ${
                      isSelected ? 'bg-indigo-600/40 text-indigo-100 border border-indigo-500/25' : 'bg-white/10 text-slate-300 border border-white/5'
                    }`}>
                      {empActiveCheckingCount}
                    </span>
                  )}
                </div>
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

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onEditEmployee(activeEmployee)}
                  title="Edit Profile"
                  className="p-2 rounded-xl border border-white/10 hover:bg-white/10 hover:border-white/15 text-slate-300 hover:text-white transition-all cursor-pointer active:scale-95"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleDeleteClick}
                  title="Delete Employee"
                  className="p-2 rounded-xl border border-red-500/15 hover:bg-red-500/10 text-red-400 hover:text-red-300 transition-all cursor-pointer active:scale-95"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={() => onOpenAssignModalForEmployee(activeEmployee.id)}
                  disabled={activeEmployee.status === 'Inactive'}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all active:scale-95 shadow-md whitespace-nowrap cursor-pointer ${
                    activeEmployee.status === 'Inactive'
                      ? 'bg-slate-700 text-slate-400 cursor-not-allowed shadow-none'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20'
                  }`}
                >
                  + Assign New Device
                </button>
              </div>
            </div>

            {/* Profile Statistics Badges */}
            <div className="flex flex-wrap gap-4 pt-1">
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
                {activeEmployee.status === 'Active' ? (
                  <span className="inline-flex items-center text-emerald-300 text-xs font-semibold leading-none">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5" />
                    Active
                  </span>
                ) : (
                  <span className="inline-flex items-center text-red-300 text-xs font-semibold leading-none">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400 mr-1.5" />
                    Inactive
                  </span>
                )}
              </div>
              {activeEmployee.role === 'admin' && (
                <div className="px-3.5 py-1.5 bg-indigo-600/10 border border-indigo-500/15 rounded-xl flex items-center gap-2">
                  <div className="text-[10px] uppercase font-mono font-bold tracking-wider text-indigo-300 leading-none">
                    Role: Administrator
                  </div>
                </div>
              )}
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
                {activeEmployee.status === 'Active' && (
                  <button
                    onClick={() => onOpenAssignModalForEmployee(activeEmployee.id)}
                    className="inline-flex text-xs text-indigo-400 hover:text-indigo-300 font-bold cursor-pointer"
                  >
                    Checkout an asset now
                  </button>
                )}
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
                          {asg.notes && (
                            <div className="mt-2.5 p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300 italic">
                              "{asg.notes}"
                            </div>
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

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md" onClick={() => setShowDeleteConfirm(false)} />
          <div className="bg-[#0f172a]/95 backdrop-blur-2xl rounded-2xl border border-white/10 shadow-2xl max-w-sm w-full z-50 overflow-hidden text-slate-200 animate-fade-in font-sans">
            <div className="p-6 space-y-4">
              {hasActiveCheckouts ? (
                /* ── BLOCKED: Has active assignments ── */
                <>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
                      <AlertCircle className="w-5 h-5 text-amber-400" />
                    </div>
                    <div>
                      <h3 className="font-display font-semibold text-sm text-white">Cannot Delete Employee</h3>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        <span className="font-semibold text-white">{activeEmployee.name}</span> has{' '}
                        <span className="font-semibold text-amber-300">{employeeActiveAssignments.length} active asset{employeeActiveAssignments.length !== 1 ? 's' : ''}</span>{' '}
                        checked out. Return all assigned equipment before removing this employee record.
                      </p>
                    </div>
                  </div>
                  <div className="flex justify-end pt-2">
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-4 py-2 bg-white/10 hover:bg-white/15 rounded-xl text-xs font-semibold text-white transition-all cursor-pointer active:scale-95"
                    >
                      Understood
                    </button>
                  </div>
                </>
              ) : (
                /* ── CONFIRM: No active assignments ── */
                <>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center shrink-0">
                      <Trash2 className="w-5 h-5 text-red-400" />
                    </div>
                    <div>
                      <h3 className="font-display font-semibold text-sm text-white">Delete Employee?</h3>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        Are you sure you want to permanently remove <span className="font-semibold text-white">{activeEmployee.name}</span> from the system?
                        This action cannot be undone.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-4 py-2 border border-white/10 hover:bg-white/10 rounded-xl text-xs font-semibold text-slate-300 transition-colors cursor-pointer active:scale-95"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={confirmDelete}
                      className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-semibold transition-all shadow-md shadow-red-600/25 flex items-center gap-1.5 cursor-pointer active:scale-95"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Employee</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
