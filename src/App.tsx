import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardPage from './components/DashboardPage';
import EmployeePage from './components/EmployeePage';
import TimelineLogsPage from './components/TimelineLogsPage';
import AssignmentModal from './components/AssignmentModal';
import ReturnConfirmModal from './components/ReturnConfirmModal';
import LoginPage from './components/LoginPage';
import EmployeeFormModal from './components/EmployeeFormModal';

import { Employee, Asset, Assignment, TimelineEvent } from './types';
import { initialEmployees, initialAssets, initialAssignments, initialTimelineEvents } from './mockData';

export default function App() {
  // ─── AUTH STATE ───
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('assetflow_auth') === 'true';
  });

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('assetflow_auth');
    localStorage.removeItem('assetflow_auth_time');
    setIsLoggedIn(false);
  };

  // ─── If not logged in, show login page ───
  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }

  // ─── MAIN APP (only renders when authenticated) ───
  return <AuthenticatedApp onLogout={handleLogout} />;
}

// ═══════════════════════════════════════════════════════
// Authenticated App Shell — only rendered after login
// ═══════════════════════════════════════════════════════
function AuthenticatedApp({ onLogout }: { onLogout: () => void }) {
  // Navigation active tab page
  const [currentPage, setCurrentPage] = useState<string>('assets');

  // Unified Search inputs
  const [globalSearch, setGlobalSearch] = useState<string>('');

  // Primary mock databases
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [assets, setAssets] = useState<Asset[]>(initialAssets);
  const [assignments, setAssignments] = useState<Assignment[]>(initialAssignments);

  // Audit Timeline Database
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>(initialTimelineEvents);

  // Deep Link States for connecting pages instantly
  const [highlightedAssetId, setHighlightedAssetId] = useState<string | null>(null);

  // Assignment Modal Controls
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [targetAssignAssetId, setTargetAssignAssetId] = useState<string | null>(null);
  const [targetAssignEmployeeId, setTargetAssignEmployeeId] = useState<string | null>(null);

  // Deep Link to Employee page
  const [targetEmployeeId, setTargetEmployeeId] = useState<string | null>(null);

  // Return Modal Controls
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [targetReturnAssetId, setTargetReturnAssetId] = useState<string | null>(null);

  // Employee Form Modal Controls
  const [isEmployeeFormOpen, setIsEmployeeFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  // Technician Administrator (Logged in Identity)
  const activeTechnician: Employee = {
    id: "EMP-TECH",
    name: "David Chen",
    department: "Information Technology",
    email: "david.chen@assetflow.corp",
    status: "Active",
    location: "Global IT Command Center (HQ)",
    role: "admin",
    avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuB7KqqRae1ipp-Omr5IeY0bkqwrbjqjREbRMGWbprR122Dz7ZlxXxkoxU7Y1cmr4TLj843MEdFUyEwSkZBDX5Irm9qDwUROHFJGZItdXgvLYHcp3JFs22aO5kHx9Zl3-6wf5rN-YRDyZrnzJuRQjODfnezW0gRKflsHpGouOim7_6WKQ1R6uXM_wsYtiQeZMU59E6NH91MEx_6TgLzBiIl7bzJYKE6RlyBXb8-HcQWCYAdTFio8Nn770ZUTl70nqvkWnhB91Yas1xc"
  };

  // ═══════════════════════════════════════
  // ASSET MUTATION HANDLERS
  // ═══════════════════════════════════════

  // State mutation handler: RETURN ASSET
  const handleReturnAsset = (assetId: string, condition: string, note: string) => {
    const targetAsset = assets.find(a => a.id === assetId);
    const todayStr = new Date().toISOString().split('T')[0];
    const finalStatus = condition === 'Damaged' ? 'In Repair' : 'Available';

    setAssets(prev => prev.map(a => {
      if (a.id === assetId) {
        return { ...a, status: finalStatus };
      }
      return a;
    }));

    setAssignments(prev => prev.map(asg => {
      if (asg.assetId === assetId && asg.returnDate === null) {
        return { ...asg, returnDate: todayStr, condition: condition };
      }
      return asg;
    }));

    if (targetAsset) {
      const returnEvt: TimelineEvent = {
        id: `evt-return-${Date.now()}`,
        assetId: assetId,
        type: condition === 'Damaged' ? 'Repair' : 'Return',
        timestamp: `${todayStr} - 03:00 PM`,
        title: condition === 'Damaged'
          ? `Returned damaged — routed to repair queue`
          : `Returned to IT inventory (${condition})`,
        actor: activeTechnician.name,
        note: note || `Hardware return completed. Condition: ${condition}. Status set to ${finalStatus}.`
      };
      setTimelineEvents(prev => [...prev, returnEvt]);
    }
  };

  const handleOpenReturnModal = (assetId: string) => {
    setTargetReturnAssetId(assetId);
    setIsReturnModalOpen(true);
  };

  // State mutation handler: ASSIGN ASSET
  const handleConfirmAssignment = (employeeId: string, assetId: string, checkoutDate: string, note: string) => {
    const targetAsset = assets.find(a => a.id === assetId);
    const assigneeEmployee = employees.find(e => e.id === employeeId);

    setAssets(prev => prev.map(a => {
      if (a.id === assetId) {
        return { ...a, status: 'Assigned' };
      }
      return a;
    }));

    const newAsg: Assignment = {
      id: `asg-new-${Date.now()}`,
      employeeId: employeeId,
      assetId: assetId,
      checkoutDate: checkoutDate,
      returnDate: null,
      note: note,
      condition: "Excellent",
      handledBy: activeTechnician.name
    };
    setAssignments(prev => [...prev, newAsg]);

    if (targetAsset && assigneeEmployee) {
      const checkoutEvt: TimelineEvent = {
        id: `evt-chk-${Date.now()}`,
        assetId: assetId,
        type: 'Checkout',
        timestamp: `${checkoutDate} - 09:30 AM`,
        title: `Asset assigned to ${assigneeEmployee.name}`,
        actor: activeTechnician.name,
        targetName: assigneeEmployee.name,
        note: note
      };
      setTimelineEvents(prev => [...prev, checkoutEvt]);
    }

    setIsAssignModalOpen(false);
    setTargetAssignAssetId(null);
    setTargetAssignEmployeeId(null);
  };

  // State mutation handler: ADD NEW INDEPENDENT ASSET
  const handleAddNewAsset = (newAssetSpecs: Omit<Asset, 'id'>) => {
    const freshId = `AST-${String(assets.length + 1).padStart(3, '0')}`;
    const freshAsset: Asset = {
      ...newAssetSpecs,
      id: freshId
    };
    setAssets(prev => [...prev, freshAsset]);

    const introEvt: TimelineEvent = {
      id: `evt-intro-${Date.now()}`,
      assetId: freshId,
      type: 'Return',
      timestamp: `${newAssetSpecs.purchaseDate} - 08:00 AM`,
      title: `Asset registered in database`,
      actor: activeTechnician.name,
      note: `Hardware acquired from vendor "${newAssetSpecs.vendor || 'Authorized Supplier'}". Initial deployment configuration pending.`
    };
    setTimelineEvents(prev => [...prev, introEvt]);
  };

  // Open modal config
  const handleOpenAssignModal = (assetId: string) => {
    setTargetAssignAssetId(assetId);
    setIsAssignModalOpen(true);
  };

  // ═══════════════════════════════════════
  // EMPLOYEE CRUD HANDLERS
  // ═══════════════════════════════════════

  const handleAddEmployee = () => {
    setEditingEmployee(null);
    setIsEmployeeFormOpen(true);
  };

  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee);
    setIsEmployeeFormOpen(true);
  };

  const handleDeleteEmployee = (employeeId: string) => {
    setEmployees(prev => prev.filter(e => e.id !== employeeId));
  };

  const handleSaveEmployee = (employeeData: Omit<Employee, 'id'> & { id?: string }) => {
    if (employeeData.id) {
      // EDIT existing
      setEmployees(prev => prev.map(e => {
        if (e.id === employeeData.id) {
          return { ...e, ...employeeData } as Employee;
        }
        return e;
      }));
    } else {
      // ADD new
      const newId = `EMP-${String(200 + employees.length).padStart(3, '0')}`;
      const newEmployee: Employee = {
        ...employeeData,
        id: newId,
      } as Employee;
      setEmployees(prev => [...prev, newEmployee]);
    }
  };

  // ═══════════════════════════════════════
  // NAVIGATION
  // ═══════════════════════════════════════

  const transitionToEmployeeRecord = (empId: string) => {
    setTargetEmployeeId(empId);
    setCurrentPage('employees');
  };

  const transitionToAssetTimeline = (assetId: string) => {
    setHighlightedAssetId(assetId);
    setCurrentPage('logs');
  };

  // Get active asset for assignment modal (null when opened from Employee page for device selection)
  const selectedAssignAsset = assets.find(a => a.id === targetAssignAssetId) || null;

  // All available assets for the device picker in the assignment modal
  const availableAssetsForPicker = assets.filter(a => a.status === 'Available');

  // Render context selector page
  const renderSelectedPage = () => {
    switch (currentPage) {
      case 'employees':
        return (
          <EmployeePage
            employees={employees}
            assets={assets}
            assignments={assignments}
            onReturnAsset={handleOpenReturnModal}
            onSelectAsset={transitionToAssetTimeline}
            initialSelectedEmpId={targetEmployeeId}
            onOpenAssignModalForEmployee={(empId) => {
              // Open assignment modal with employee pre-selected; let user pick the device
              const hasAvailable = assets.some(a => a.status === 'Available');
              if (hasAvailable) {
                setTargetAssignEmployeeId(empId);
                setTargetAssignAssetId(null); // No pre-selected asset — user picks in modal
                setIsAssignModalOpen(true);
              } else {
                alert('No hardware currently available in primary storage cache. Register a new asset first.');
              }
            }}
            onAddEmployee={handleAddEmployee}
            onEditEmployee={handleEditEmployee}
            onDeleteEmployee={handleDeleteEmployee}
          />
        );
      case 'logs':
        return (
          <TimelineLogsPage
            assets={assets}
            employees={employees}
            assignments={assignments}
            timelineEvents={timelineEvents}
            selectedAssetId={highlightedAssetId}
            onPageChange={setCurrentPage}
            onSelectEmployee={transitionToEmployeeRecord}
          />
        );
      case 'assets':
      default:
        return (
          <DashboardPage
            assets={assets}
            employees={employees}
            assignments={assignments}
            onOpenAssignModal={handleOpenAssignModal}
            onReturnAsset={handleOpenReturnModal}
            onSelectEmployee={transitionToEmployeeRecord}
            onSelectAsset={transitionToAssetTimeline}
            onAddNewAsset={handleAddNewAsset}
            globalSearch={globalSearch}
          />
        );
    }
  };

  const getPageTitle = () => {
    switch (currentPage) {
      case 'employees': return 'Employee Profile View';
      case 'logs': return 'Asset Allocation & Audit Trail';
      case 'assets':
      default: return 'Hardware Assets Dashboard';
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex text-slate-200 leading-normal selection:bg-indigo-600 selection:text-white relative overflow-hidden">
      {/* Mesh Gradient Background Decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/15 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/15 rounded-full blur-[100px] pointer-events-none z-0"></div>

      {/* 1. PERSIST SIDEBAR BAR */}
      <Sidebar
        currentPage={currentPage}
        onPageChange={(page) => {
          setCurrentPage(page);
          if (page !== 'logs') {
            setHighlightedAssetId(null);
          }
        }}
        onLogout={onLogout}
      />

      {/* 2. MAIN LAYOUT SHELF CONTENT */}
      <div className="flex-1 pl-64 transition-all duration-200 z-10 relative">

        {/* TOP INTERACTIVE TOOLBAR HEADER */}
        <Header
          searchTerm={globalSearch}
          onSearchChange={(value) => {
            setGlobalSearch(value);
            if (value && currentPage !== 'assets') {
              setCurrentPage('assets');
            }
          }}
          title={getPageTitle()}
          activeUser={activeTechnician}
          onLogout={onLogout}
        />

        {/* PAGE DOCK CANVAS AREA */}
        <main className="pt-24 pb-12 px-8 max-w-7xl mx-auto space-y-6">
          {renderSelectedPage()}
        </main>
      </div>

      {/* 3. ASSIGNMENT MODAL FORM DIALOG */}
      <AssignmentModal
        isOpen={isAssignModalOpen}
        asset={selectedAssignAsset}
        availableAssets={availableAssetsForPicker}
        employees={employees}
        initialEmployeeId={targetAssignEmployeeId}
        onClose={() => {
          setIsAssignModalOpen(false);
          setTargetAssignAssetId(null);
          setTargetAssignEmployeeId(null);
        }}
        onConfirm={handleConfirmAssignment}
      />

      {/* 4. RETURN CONFIRMATION MODAL */}
      <ReturnConfirmModal
        isOpen={isReturnModalOpen}
        asset={assets.find(a => a.id === targetReturnAssetId) || null}
        onClose={() => {
          setIsReturnModalOpen(false);
          setTargetReturnAssetId(null);
        }}
        onConfirm={(condition, note) => {
          if (targetReturnAssetId) {
            handleReturnAsset(targetReturnAssetId, condition, note);
          }
          setIsReturnModalOpen(false);
          setTargetReturnAssetId(null);
        }}
      />

      {/* 5. EMPLOYEE ADD/EDIT FORM MODAL */}
      <EmployeeFormModal
        isOpen={isEmployeeFormOpen}
        employee={editingEmployee}
        onClose={() => {
          setIsEmployeeFormOpen(false);
          setEditingEmployee(null);
        }}
        onSave={handleSaveEmployee}
      />
    </div>
  );
}
