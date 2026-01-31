import { useState } from 'react';
import Sidebar from './components/Sidebar';
import MarketPrice from './components/MarketPrice';
import RefiningCalc from './components/RefiningCalc';
import SessionTracker from './components/SessionTracker';

function App() {
  const [activePage, setActivePage] = useState('market-prices');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const renderPage = () => {
    switch (activePage) {
      case 'market-prices':
        return <MarketPrice />;
      case 'refining-calc':
        return <RefiningCalc />;
      case 'session-tracker':
        return <SessionTracker />;
      case 'crafting-calc':
        return <div className="coming-soon-page">Calculadora de Crafting - Em breve!</div>;
      case 'transport-calc':
        return <div className="coming-soon-page">Calculadora de Transporte - Em breve!</div>;
      default:
        return <MarketPrice />;
    }
  };

  return (
    <div className={`app-layout ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <Sidebar
        activePage={activePage}
        onPageChange={setActivePage}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
