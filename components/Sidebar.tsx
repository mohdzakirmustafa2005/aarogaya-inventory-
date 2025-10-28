
import React from 'react';
import type { View } from '../App';
import { DashboardIcon } from './icons/DashboardIcon';
import { MedicineIcon } from './icons/MedicineIcon';
import { SalesIcon } from './icons/SalesIcon';
import { PurchaseIcon } from './icons/PurchaseIcon';
import { ReportIcon } from './icons/ReportIcon';
import { LogoutIcon } from './icons/LogoutIcon';

interface SidebarProps {
  activeView: View;
  setActiveView: (view: View) => void;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: DashboardIcon },
  { id: 'medicines', label: 'Medicines', icon: MedicineIcon },
  { id: 'sales', label: 'Billing / Sales', icon: SalesIcon },
  { id: 'purchases', label: 'Purchases', icon: PurchaseIcon },
  { id: 'reports', label: 'Reports', icon: ReportIcon },
];

export const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView }) => {
    const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  const NavLink: React.FC<{
    view: View;
    label: string;
    Icon: React.ElementType;
  }> = ({ view, label, Icon }) => {
    const isActive = activeView === view;
    const baseClasses = "flex items-center p-3 my-1 rounded-lg transition-colors duration-200";
    const activeClasses = "bg-primary text-white shadow-md";
    const inactiveClasses = "text-gray-600 hover:bg-teal-100 hover:text-primary";
    
    return (
      <a href="#" onClick={() => { setActiveView(view); setIsSidebarOpen(false); }} className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}>
        <Icon className="h-6 w-6" />
        <span className="ml-4 font-medium">{label}</span>
      </a>
    );
  };

  return (
    <>
    <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="md:hidden fixed top-4 left-4 z-30 p-2 bg-white rounded-full shadow-lg">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
        </svg>
    </button>
    <aside className={`bg-white text-gray-800 w-64 flex-shrink-0 flex-col z-20 md:flex transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
      <div className="flex items-center justify-center h-20 border-b">
        <h1 className="text-2xl font-bold text-primary">Arogya Inventory</h1>
      </div>
      <nav className="flex-1 p-4">
        {navItems.map(item => (
          <NavLink key={item.id} view={item.id as View} label={item.label} Icon={item.icon} />
        ))}
      </nav>
      <div className="p-4 border-t">
        <a href="#" onClick={() => window.location.reload()} className="flex items-center p-3 rounded-lg text-gray-600 hover:bg-red-100 hover:text-red-600">
          <LogoutIcon className="h-6 w-6" />
          <span className="ml-4 font-medium">Logout</span>
        </a>
      </div>
    </aside>
    </>
  );
};
