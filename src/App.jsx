import { useState, useEffect } from 'react';
import { LayoutDashboard, PlusCircle, TrendingUp, Settings as SettingsIcon } from 'lucide-react';
import { useStore } from './hooks/useStore';
import Dashboard from './views/Dashboard';
import NewEntry from './views/NewEntry';
import History from './views/History';
import Settings from './views/Settings';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'new', label: 'Neu', icon: PlusCircle },
  { id: 'history', label: 'Verlauf', icon: TrendingUp },
  { id: 'settings', label: 'Einstellungen', icon: SettingsIcon },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const store = useStore();

  const switchTab = (id) => {
    if (id === activeTab) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setActiveTab(id);
      setIsTransitioning(false);
    }, 150);
  };

  const renderView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard entries={store.entries} userName={store.userName} />;
      case 'new':
        return (
          <NewEntry
            addEntry={store.addEntry}
            getLastRefs={store.getLastRefs}
            onSaved={() => switchTab('dashboard')}
          />
        );
      case 'history':
        return <History entries={store.entries} deleteEntry={store.deleteEntry} />;
      case 'settings':
        return (
          <Settings
            entries={store.entries}
            defaultRefs={store.defaultRefs}
            updateDefaultRefs={store.updateDefaultRefs}
            userName={store.userName}
            updateUserName={store.updateUserName}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div
      className="flex flex-col min-h-[100dvh] w-full relative"
      style={{ maxWidth: '430px', margin: '0 auto', background: '#F2F2F7' }}
    >
      {/* Page Content */}
      <main
        className="flex-1 overflow-y-auto"
        style={{
          paddingBottom: '100px',
          opacity: isTransitioning ? 0 : 1,
          transform: isTransitioning ? 'translateY(8px)' : 'translateY(0)',
          transition: 'opacity 0.15s ease, transform 0.15s ease',
        }}
      >
        {renderView()}
      </main>

      {/* Frosted Glass Tab Bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 flex justify-center"
      >
        <div
          className="w-full flex"
          style={{
            maxWidth: '430px',
            height: '84px',
            paddingBottom: 'max(20px, env(safe-area-inset-bottom))',
            background: 'rgba(249, 249, 249, 0.78)',
            backdropFilter: 'saturate(180%) blur(20px)',
            WebkitBackdropFilter: 'saturate(180%) blur(20px)',
            borderTop: '0.5px solid rgba(0, 0, 0, 0.1)',
          }}
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => switchTab(id)}
                className="flex-1 flex flex-col items-center justify-center gap-0.5"
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 0,
                  transition: 'color 0.2s ease',
                  color: isActive ? '#007AFF' : '#8E8E93',
                }}
              >
                <Icon
                  size={24}
                  strokeWidth={isActive ? 2.2 : 1.5}
                  style={{ transition: 'all 0.2s ease' }}
                />
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: isActive ? 600 : 500,
                    transition: 'all 0.2s ease',
                  }}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
