import React, { useState, useEffect } from 'react';
import { Overview } from './components/Overview';
import { Sessions } from './components/Sessions';
import { Users } from './components/Users';
import { Security } from './components/Security';
import { AskTheData } from './components/AskTheData';
import { Login } from './components/Login';
import { Tenants } from './components/Tenants';
import { getTerminology } from './utils/terminology';

type ViewType = 'overview' | 'sessions' | 'users' | 'security' | 'ask' | 'tenants';

export const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return !!localStorage.getItem('admin_token');
  });
  const [user, setUser] = useState<any>(() => {
    const u = localStorage.getItem('admin_user');
    return u ? JSON.parse(u) : null;
  });
  const [currentView, setCurrentView] = useState<ViewType>('overview');
  const [dataSnapshot, setDataSnapshot] = useState<any>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  const terms = getTerminology(user);

  const titles: Record<ViewType, string> = {
    overview: user?.tenant_type === 'ENTERPRISE' ? "Shift Console" : "Overview",
    sessions: terms.sessionPlural,
    users: user?.tenant_type === 'ENTERPRISE' ? "Personnel Registry" : "User Registry",
    security: "Security & Integrity",
    ask: "Ask the Data",
    tenants: "Manage Tenants"
  };

  const subs: Record<ViewType, string> = {
    overview: `${terms.subOverview} · 13 Jul 2026 · All departments`,
    sessions: `${terms.subOverview} · Today's schedule`,
    users: `${terms.subOverview} · ${terms.registrySubtitle}`,
    security: `${terms.subOverview} · Last 30 days`,
    ask: "Query the live dataset in natural language",
    tenants: "SaaS Control Center · Onboard and audit clients"
  };

  useEffect(() => {
    const handleAuthFailed = () => {
      setIsAuthenticated(false);
      setUser(null);
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      localStorage.removeItem('admin_tenant');
    };
    window.addEventListener('admin-auth-failed', handleAuthFailed);
    return () => window.removeEventListener('admin-auth-failed', handleAuthFailed);
  }, []);

  const handleLoginSuccess = (token: string, userProfile: any, tenant: string) => {
    localStorage.setItem('admin_token', token);
    localStorage.setItem('admin_user', JSON.stringify(userProfile));
    localStorage.setItem('admin_tenant', tenant);
    setUser(userProfile);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    localStorage.removeItem('admin_tenant');
    setUser(null);
    setIsAuthenticated(false);
  };

  const getInitials = () => {
    if (!user) return 'AD';
    if (user.first_name && user.last_name) {
      return (user.first_name[0] + user.last_name[0]).toUpperCase();
    }
    return user.username.slice(0, 2).toUpperCase();
  };

  const handleDataSnapshot = (snapshot: any) => {
    setDataSnapshot(snapshot);
  };

  const renderView = () => {
    switch (currentView) {
      case 'overview':
        return <Overview onDataSnapshot={handleDataSnapshot} />;
      case 'sessions':
        return <Sessions />;
      case 'users':
        return <Users />;
      case 'security':
        return <Security />;
      case 'ask':
        return <AskTheData dataSnapshot={dataSnapshot} />;
      case 'tenants':
        return <Tenants />;
      default:
        return <Overview onDataSnapshot={handleDataSnapshot} />;
    }
  };

  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="app">
      {/* SIDEBAR OVERLAY */}
      <div 
        className={`sidebar-overlay ${isSidebarOpen ? 'active' : ''}`}
        onClick={() => setIsSidebarOpen(false)}
      />

      {/* SIDEBAR */}
      <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="brand" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="brand-mark">
              <span className="dot"></span>
              ATTENDA
            </div>
            <div className="brand-sub">Audit Console — {user?.tenant_name || 'System'}</div>
          </div>
          <button 
            className="sidebar-close"
            onClick={() => setIsSidebarOpen(false)}
            style={{
              display: 'none',
              background: 'none',
              border: 'none',
              color: 'var(--ink-dim)',
              fontSize: '18px',
              cursor: 'pointer',
              padding: '4px'
            }}
          >
            ✕
          </button>
        </div>
        <nav className="nav">
          <div className="nav-label">Analytics</div>
          <div
            className={`nav-item ${currentView === 'overview' ? 'active' : ''}`}
            onClick={() => { setCurrentView('overview'); setIsSidebarOpen(false); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <rect x="3" y="12" width="4" height="8" />
              <rect x="10" y="7" width="4" height="13" />
              <rect x="17" y="3" width="4" height="17" />
            </svg>
            {user?.is_superuser ? 'Global Overview' : 'Overview'}
          </div>
          {user?.is_superuser && (
            <div
              className={`nav-item ${currentView === 'tenants' ? 'active' : ''}`}
              onClick={() => { setCurrentView('tenants'); setIsSidebarOpen(false); }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              Manage Tenants
            </div>
          )}
          <div
            className={`nav-item ${currentView === 'sessions' ? 'active' : ''}`}
            onClick={() => { setCurrentView('sessions'); setIsSidebarOpen(false); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <rect x="3" y="4" width="18" height="17" rx="1.5" />
              <path d="M3 9h18M8 2v4M16 2v4" />
            </svg>
            Sessions
          </div>
          <div
            className={`nav-item ${currentView === 'users' ? 'active' : ''}`}
            onClick={() => { setCurrentView('users'); setIsSidebarOpen(false); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="12" cy="8" r="3.2" />
              <path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" />
            </svg>
            User Registry
          </div>
          <div
            className={`nav-item ${currentView === 'security' ? 'active' : ''}`}
            onClick={() => { setCurrentView('security'); setIsSidebarOpen(false); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
            </svg>
            Security &amp; Integrity
          </div>
          <div className="nav-label">Intelligence</div>
          <div
            className={`nav-item ${currentView === 'ask' ? 'active' : ''}`}
            onClick={() => { setCurrentView('ask'); setIsSidebarOpen(false); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M12 2l1.8 5.4L19 9l-5.2 1.6L12 16l-1.8-5.4L5 9l5.2-1.6L12 2z" />
            </svg>
            Ask the Data
          </div>
        </nav>
        <div className="sidebar-foot">
          <div className="live">Live sync — Redis channel</div>
          Last event 12s ago
        </div>
      </aside>

      {/* MAIN */}
      <main className="main">
        <div className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button 
              className="menu-toggle" 
              onClick={() => setIsSidebarOpen(true)}
              style={{
                display: 'none',
                background: 'none',
                border: '1px solid var(--line)',
                color: 'var(--ink)',
                cursor: 'pointer',
                padding: '8px',
                borderRadius: 'var(--radius)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
            <div>
              <h1 id="topbar-title">{titles[currentView]}</h1>
              <div className="sub" id="topbar-sub">{subs[currentView]}</div>
            </div>
          </div>
          <div className="topbar-right">
            <div className="chip ok">● 3 sessions in progress</div>
            <div className="chip">BLE tokens rotating · 60s</div>
            <div className="admin-profile" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div className="admin-pill" title={`${user?.first_name || ''} ${user?.last_name || ''}`}>
                {getInitials()}
              </div>
              <button 
                className="logout-btn" 
                onClick={handleLogout}
                style={{
                  background: 'none',
                  border: '1px solid var(--line)',
                  color: 'var(--ink-dim)',
                  fontFamily: 'var(--mono)',
                  fontSize: '11px',
                  padding: '5px 10px',
                  borderRadius: 'var(--radius)',
                  cursor: 'pointer',
                  transition: 'color .12s, border-color .12s'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.color = 'var(--rust)';
                  e.currentTarget.style.borderColor = 'var(--rust-dim)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.color = 'var(--ink-dim)';
                  e.currentTarget.style.borderColor = 'var(--line)';
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Views wrapper */}
        <section className="view active">
          {renderView()}
        </section>
      </main>
    </div>
  );
};

export default App;
