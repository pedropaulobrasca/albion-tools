import {
  Swords,
  BarChart3,
  Flame,
  Hammer,
  Truck,
  Wallet,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

// Menu items - adicione novas ferramentas aqui
const MENU_ITEMS = [
  {
    id: 'market-prices',
    name: 'Market Prices',
    icon: BarChart3,
    description: 'Preços em todas as cidades'
  },
  {
    id: 'refining-calc',
    name: 'Refino',
    icon: Flame,
    description: 'Calculadora de refino'
  },
  {
    id: 'session-tracker',
    name: 'Sessões',
    icon: Wallet,
    description: 'Registro de lucros'
  },
  {
    id: 'crafting-calc',
    name: 'Crafting',
    icon: Hammer,
    description: 'Calculadora de craft',
    disabled: true
  },
  {
    id: 'transport-calc',
    name: 'Transporte',
    icon: Truck,
    description: 'Lucro de transporte',
    disabled: true
  },
];

export default function Sidebar({ activePage, onPageChange, collapsed, onToggle }) {
  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="logo">
          <Swords className="logo-icon" size={24} />
          {!collapsed && <span className="logo-text">Albion Tools</span>}
        </div>
        <button className="toggle-btn" onClick={onToggle}>
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className="sidebar-nav">
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`nav-item ${activePage === item.id ? 'active' : ''} ${item.disabled ? 'disabled' : ''}`}
              onClick={() => !item.disabled && onPageChange(item.id)}
              title={collapsed ? item.name : ''}
              disabled={item.disabled}
            >
              <Icon className="nav-icon" size={20} />
              {!collapsed && (
                <div className="nav-content">
                  <span className="nav-name">{item.name}</span>
                  <span className="nav-desc">{item.description}</span>
                </div>
              )}
              {item.disabled && !collapsed && <span className="coming-soon">Em breve</span>}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        {!collapsed && (
          <a
            href="https://www.albion-online-data.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="data-credit"
          >
            Dados via Albion Data Project
          </a>
        )}
      </div>
    </aside>
  );
}

export { MENU_ITEMS };
