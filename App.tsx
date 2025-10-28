
import React, { useState, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { MedicineList } from './components/MedicineList';
import { Sales } from './components/Sales';
import { Purchases } from './components/Purchases';
import { Reports } from './components/Reports';
import { LoginScreen } from './components/LoginScreen';
import { useInventory } from './hooks/useInventory';

export type View = 'dashboard' | 'medicines' | 'sales' | 'purchases' | 'reports';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeView, setActiveView] = useState<View>('dashboard');
  const inventory = useInventory();

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const MainContent = useMemo(() => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard inventory={inventory} />;
      case 'medicines':
        return <MedicineList inventory={inventory} />;
      case 'sales':
        return <Sales inventory={inventory} />;
      case 'purchases':
        return <Purchases inventory={inventory} />;
      case 'reports':
        return <Reports inventory={inventory} />;
      default:
        return <Dashboard inventory={inventory} />;
    }
  }, [activeView, inventory]);
  
  if (!isLoggedIn) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      <Sidebar activeView={activeView} setActiveView={setActiveView} />
      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-4 md:p-8">
            {MainContent}
        </div>
      </main>
    </div>
  );
};

export default App;
