import React, { Component } from 'react';

class Header extends Component {
  render() {
    const {
      user,
      token,
      backendStatus,
      currentView,
      onNavigate,
      onOpenLibrary,
      onOpenAnalytics,
      onOpenSettings,
      onLogout
    } = this.props;

    const isHealthy = backendStatus === 'healthy';
    const isAuthenticated = Boolean(user && token);
    const isAdmin = user && user.role === 'admin';

    return (
      <header className="lumina-header">
        {/* Brand Identity */}
        <div className="brand-section">
          <div
            className="brand-emblem"
            onClick={() => onNavigate('reader')}
            style={{ cursor: 'pointer' }}
            title="Go to LexiLumina Reader"
          >
            LL
          </div>
          <div className="brand-title-wrap" onClick={() => onNavigate('reader')} style={{ cursor: 'pointer' }}>
            <div className="brand-title-row">
              <span className="brand-name">LEXILUMINA</span>
              <span className="unesco-badge">UNESCO SDG 4</span>
            </div>
            <span className="brand-subtitle">Cognitive Literacy Engine & Adaptive Reader</span>
          </div>
        </div>

        {/* View Navigation Tabs */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            className={`btn-ghost-nav ${currentView === 'reader' ? 'active' : ''}`}
            style={currentView === 'reader' ? { borderColor: 'var(--cyan-primary)', color: 'var(--cyan-primary)', background: 'rgba(16, 224, 248, 0.12)' } : {}}
            onClick={() => onNavigate('reader')}
          >
            <span>📖</span>
            <span>Reader</span>
          </button>

          <button
            className={`btn-ghost-nav ${currentView === 'learner-dashboard' ? 'active' : ''}`}
            style={currentView === 'learner-dashboard' ? { borderColor: 'var(--cyan-primary)', color: 'var(--cyan-primary)', background: 'rgba(16, 224, 248, 0.12)' } : {}}
            onClick={() => onNavigate('learner-dashboard')}
            title="Protected: Learner Dashboard (Requires Auth)"
          >
            <span>🎓</span>
            <span>Learner Portal</span>
          </button>

          <button
            className={`btn-ghost-nav ${currentView === 'researcher-portal' ? 'active' : ''}`}
            style={currentView === 'researcher-portal'
              ? { borderColor: 'var(--amber-accent)', color: 'var(--amber-accent)', background: 'rgba(251, 167, 35, 0.15)' }
              : (isAdmin ? { borderColor: 'rgba(251, 167, 35, 0.3)' } : {})
            }
            onClick={() => onNavigate('researcher-portal')}
            title="Guarded: UNESCO Researcher & Admin Clearance Required"
          >
            <span>🔬</span>
            <span>Research Portal</span>
            {isAdmin && (
              <span style={{ fontSize: '9px', background: 'var(--amber-accent)', color: '#090d16', padding: '1px 5px', borderRadius: '4px', fontWeight: 800 }}>
                ADMIN
              </span>
            )}
          </button>
        </nav>

        {/* System Health Status Indicator */}
        <div className="header-center-telemetry">
          <div className="hud-pill" title="Backend Server Health on Port 5001">
            <span
              className="status-indicator-dot"
              style={{
                backgroundColor: isHealthy ? '#1ec97e' : '#f04d9a',
                boxShadow: isHealthy ? '0 0 8px #1ec97e' : '0 0 8px #f04d9a'
              }}
            />
            <span>API: {isHealthy ? 'REST Online (5001)' : 'Offline'}</span>
          </div>
        </div>

        {/* Global Action Tools & User Profile Gateway */}
        <div className="header-actions">
          <button className="btn-ghost-nav" onClick={onOpenLibrary} title="Browse UNESCO Reading Library">
            <span>📚</span>
            <span>Catalog</span>
          </button>

          <button className="btn-ghost-nav" onClick={onOpenAnalytics} title="View Cognitive Analytics Telemetry">
            <span>📊</span>
            <span>Telemetry</span>
          </button>

          <button className="btn-ghost-nav" onClick={onOpenSettings} title="Customize Typography & Optical Tint Overlays">
            <span>⚙️</span>
            <span>Settings</span>
          </button>

          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                className="user-profile-badge"
                onClick={() => onNavigate('profile-editor')}
                title="Click to view & edit profile (PUT /api/auth/profile)"
              >
                <img
                  src={user && user.avatar ? user.avatar : 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex'}
                  alt={user ? user.name : 'User'}
                  className="user-avatar-mini"
                  style={isAdmin ? { borderColor: 'var(--amber-accent)' } : {}}
                />
                <div className="user-profile-meta">
                  <span className="user-name-label">{user ? user.name : 'Learner'}</span>
                  <span className="user-role-label" style={isAdmin ? { color: 'var(--amber-accent)' } : {}}>
                    {user ? user.role : 'Learner'}
                  </span>
                </div>
              </div>

              <button
                className="btn-ghost-nav"
                style={{ padding: '6px 10px', fontSize: '11px', borderColor: 'rgba(240, 77, 154, 0.4)', color: '#f04d9a' }}
                onClick={onLogout}
                title="End Authenticated Session (Clear JWT)"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              className="btn-ghost-nav"
              style={{
                background: 'linear-gradient(135deg, #10e0f8, #0099cc)',
                color: '#090d16',
                fontWeight: 800,
                border: 'none',
                boxShadow: 'var(--cyan-glow)'
              }}
              onClick={() => onNavigate('login-gateway')}
              title="Authenticate with UNESCO credentials or Demo accounts"
            >
              <span>🔐</span>
              <span>Sign In / Demo</span>
            </button>
          )}
        </div>
      </header>
    );
  }
}

export default Header;
