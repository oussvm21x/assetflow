import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardPage from './components/DashboardPage';
import EmployeePage from './components/EmployeePage';
import TimelineLogsPage from './components/TimelineLogsPage';
import AssignmentModal from './components/AssignmentModal';
import ReturnConfirmModal from './components/ReturnConfirmModal';

import { Employee, Asset, Assignment, TimelineEvent } from './types';
import { initialEmployees, initialAssets, initialAssignments, initialTimelineEvents } from './mockData';

export default function App() {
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

  // Technician Administrator (Logged in Identity representive)
  const activeTechnician: Employee = {
    id: "EMP-TECH",
    name: "David Chen",
    department: "Information Technology",
    email: "david.chen@assetflow.corp",
    status: "Active",
    location: "Global IT Command Center (HQ)",
    avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuB7KqqRae1ipp-Omr5IeY0bkqwrbjqjREbRMGWbprR122Dz7ZlxXxkoxU7Y1cmr4TLj843MEdFUyEwSkZBDX5Irm9qDwUROHFJGZItdXgvLYHcp3JFs22aO5kHx9Zl3-6wf5rN-YRDyZrnzJuRQjODfnezW0gRKflsHpGouOim7_6WKQ1R6uXM_wsYtiQeZMU59E6NH91MEx_6TgLzBiIl7bzJYKE6RlyBXb8-HcQWCYAdTFio8Nn770ZUTl70nqvkWnhB91Yas1xc"
  };

  // State mutation handler: RETURN ASSET
  const handleReturnAsset = (assetId: string, condition: string, note: string) => {
    // Capture asset reference before state mutation
    const targetAsset = assets.find(a => a.id === assetId);
    const todayStr = new Date().toISOString().split('T')[0];

    // Determine final status: Damaged items go to repair
    const finalStatus = condition === 'Damaged' ? 'In Repair' : 'Available';

    // 1. Mark asset status
    setAssets(prev => prev.map(a => {
      if (a.id === assetId) {
        return { ...a, status: finalStatus };
      }
      return a;
    }));

    // 2. Terminate the active assignment block with condition info
    setAssignments(prev => prev.map(asg => {
      if (asg.assetId === assetId && asg.returnDate === null) {
        return { ...asg, returnDate: todayStr, condition: condition };
      }
      return asg;
    }));

    // 3. Inject new audit trail return event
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

  // Open the return confirmation modal
  const handleOpenReturnModal = (assetId: string) => {
    setTargetReturnAssetId(assetId);
    setIsReturnModalOpen(true);
  };

  // State mutation handler: ASSIGN ASSET (Triggered with confirming values from the modal dialog)
  const handleConfirmAssignment = (employeeId: string, checkoutDate: string, note: string) => {
    if (!targetAssignAssetId) return;

    // Capture references before state mutations
    const targetAsset = assets.find(a => a.id === targetAssignAssetId);
    const assigneeEmployee = employees.find(e => e.id === employeeId);

    // 1. Mark asset as Assigned
    setAssets(prev => prev.map(a => {
      if (a.id === targetAssignAssetId) {
        return { ...a, status: 'Assigned' };
      }
      return a;
    }));

    // 2. Insert new assignment record block
    const newAsg: Assignment = {
      id: `asg-new-${Date.now()}`,
      employeeId: employeeId,
      assetId: targetAssignAssetId,
      checkoutDate: checkoutDate,
      returnDate: null,
      note: note,
      condition: "Excellent",
      handledBy: activeTechnician.name
    };
    setAssignments(prev => [...prev, newAsg]);

    // 3. Register timeline audit trail node
    if (targetAsset && assigneeEmployee) {
      const checkoutEvt: TimelineEvent = {
        id: `evt-chk-${Date.now()}`,
        assetId: targetAssignAssetId,
        type: 'Checkout',
        timestamp: `${checkoutDate} - 09:30 AM`,
        title: `Asset assigned to ${assigneeEmployee.name}`,
        actor: activeTechnician.name,
        targetName: assigneeEmployee.name,
        note: note
      };
      setTimelineEvents(prev => [...prev, checkoutEvt]);
    }

    // Done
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

    // Seed its very first system timeline introduction event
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

  // Jump navigators for fluid interactivity
  const transitionToEmployeeRecord = (empId: string) => {
    setTargetEmployeeId(empId);
    setCurrentPage('employees');
  };

  const transitionToAssetTimeline = (assetId: string) => {
    setHighlightedAssetId(assetId);
    setCurrentPage('logs');
  };

  // Get active asset for assignment modal
  const selectedAssignAsset = assets.find(a => a.id === targetAssignAssetId) || null;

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
              // Find an available asset to map assignation flow directly or suggest through sidebar
              const firstAvailable = assets.find(a => a.status === 'Available');
              if (firstAvailable) {
                setTargetAssignEmployeeId(empId);
                handleOpenAssignModal(firstAvailable.id);
              } else {
                alert('No hardware currently available in primary storage cache. Register a new asset first.');
              }
            }}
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
            setHighlightedAssetId(null); // Reset deep link if switched away manually
          }
        }}
      />

      {/* 2. MAIN LAYOUT SHELF CONTENT */}
      <div className="flex-1 pl-64 transition-all duration-200 z-10 relative">

        {/* TOP INTERACTIVE TOOLBAR HEADER */}
        <Header
          searchTerm={globalSearch}
          onSearchChange={(value) => {
            setGlobalSearch(value);
            // If user searches Globally from any page, route back to Dashboard lists where they see results instantly!
            if (value && currentPage !== 'assets') {
              setCurrentPage('assets');
            }
          }}
          title={getPageTitle()}
          activeUser={activeTechnician}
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
    </div>
  );
}
