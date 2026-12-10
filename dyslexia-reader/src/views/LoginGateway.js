import React, { Component } from 'react';

class LoginGateway extends Component {
  constructor(props) {
    super(props);
    this.state = {
      mode: 'login', // 'login' or 'register'
      email: '',
      password: '',
      name: '',
      readingLevel: 'Intermediate',
      error: '',
      loading: false,
      showPassword: false
    };

    this.handleLoginSubmit = this.handleLoginSubmit.bind(this);
    this.handleRegisterSubmit = this.handleRegisterSubmit.bind(this);
    this.handleDemoLogin = this.handleDemoLogin.bind(this);
  }

  handleLoginSubmit(e) {
    e.preventDefault();
    const { email, password } = this.state;
    if (!email || !password) {
      this.setState({ error: 'Please enter both email and password.' });
      return;
    }

    this.setState({ loading: true, error: '' });
    this.props.onLogin(email, password).then((res) => {
      this.setState({ loading: false });
      if (!res || !res.success) {
        this.setState({ error: (res && res.message) || 'Invalid email or password.' });
      }
    }).catch((err) => {
      this.setState({ loading: false, error: 'Network error communicating with authentication service.' });
    });
  }

  handleRegisterSubmit(e) {
    e.preventDefault();
    const { email, password, name, readingLevel } = this.state;
    if (!email || !password || !name) {
      this.setState({ error: 'All fields are required.' });
      return;
    }

    this.setState({ loading: true, error: '' });
    this.props.onRegister({ email, password, name, readingLevel }).then((res) => {
      this.setState({ loading: false });
      if (!res || !res.success) {
        this.setState({ error: (res && res.message) || 'Registration failed.' });
      }
    }).catch(() => {
      this.setState({ loading: false, error: 'Registration service error.' });
    });
  }

  handleDemoLogin(email, password) {
    this.setState({ loading: true, error: '' });
    this.props.onLogin(email, password).then((res) => {
      this.setState({ loading: false });
      if (!res || !res.success) {
        this.setState({ error: 'Demo authentication failed.' });
      }
    });
  }

  render() {
    const { guardAlert, onCancel } = this.props;
    const { mode, email, password, name, readingLevel, error, loading, showPassword } = this.state;

    return (
      <div className="login-gateway-container">
        <div className="login-gateway-card lumina-glass">
          {/* Header Brand */}
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div className="brand-emblem" style={{ margin: '0 auto 12px', width: '48px', height: '48px' }}>
              LL
            </div>
            <h1 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 6px', color: '#fff' }}>
              LEXILUMINA SECURITY GATEWAY
            </h1>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
              UNESCO SDG 4 Verified Access • 7-Day Encrypted JWT Session
            </p>
          </div>

          {/* Navigation Guard Interception Alert Banner */}
          {guardAlert && (
            <div className="guard-alert-banner">
              <span style={{ fontSize: '18px' }}>⚠️</span>
              <div>
                <strong>Navigation Guard Interception</strong>
                <p style={{ margin: '2px 0 0', fontSize: '12px' }}>{guardAlert}</p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="auth-error-banner">
              <span>✕</span> {error}
            </div>
          )}

          {/* Fast 1-Click Demo Profiles */}
          <div style={{ marginBottom: '24px' }}>
            <span style={{
              display: 'block',
              fontSize: '11px',
              fontWeight: 700,
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.8px',
              marginBottom: '10px',
              textAlign: 'center'
            }}>
              1-Click Verified Demo Credentials
            </span>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div
                className="demo-profile-card"
                onClick={() => this.handleDemoLogin('alex@unesco-literacy.org', 'password123')}
                title="Click to sign in immediately as Alex Mercer (Learner)"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <img
                    src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alex"
                    alt="Alex"
                    style={{ width: '32px', height: '32px', borderRadius: '50%' }}
                  />
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--cyan-primary)', display: 'block' }}>
                      Alex Mercer
                    </strong>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Learner (Intermediate)</span>
                  </div>
                </div>
                <span className="demo-chip-action">Launch Learner Portal →</span>
              </div>

              <div
                className="demo-profile-card admin-border"
                onClick={() => this.handleDemoLogin('elena@unesco-literacy.org', 'adminpassword')}
                title="Click to sign in immediately as Dr. Elena Rostova (Admin/Researcher)"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <img
                    src="https://api.dicebear.com/7.x/avataaars/svg?seed=Elena"
                    alt="Elena"
                    style={{ width: '32px', height: '32px', borderRadius: '50%' }}
                  />
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--amber-accent)', display: 'block' }}>
                      Dr. Elena Rostova
                    </strong>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>UNESCO Specialist (Admin)</span>
                  </div>
                </div>
                <span className="demo-chip-action admin">Launch Admin Portal →</span>
              </div>
            </div>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            marginBottom: '20px',
            borderBottom: '1px solid var(--border-subtle)',
            paddingBottom: '12px'
          }}>
            <button
              className={`gateway-tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => this.setState({ mode: 'login', error: '' })}
            >
              Sign In
            </button>
            <button
              className={`gateway-tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => this.setState({ mode: 'register', error: '' })}
            >
              Register New Profile
            </button>
          </div>

          {/* Form */}
          {mode === 'login' ? (
            <form onSubmit={this.handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label className="field-label">ACCOUNT EMAIL</label>
                <input
                  type="email"
                  placeholder="alex@unesco-literacy.org"
                  value={email}
                  onChange={(e) => this.setState({ email: e.target.value })}
                  className="gateway-input"
                  required
                />
              </div>

              <div>
                <label className="field-label">PASSWORD</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => this.setState({ password: e.target.value })}
                    className="gateway-input"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => this.setState({ showPassword: !showPassword })}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-gateway-submit"
              >
                {loading ? 'Authenticating & Verifying JWT...' : 'Authorize & Enter Portal'}
              </button>
            </form>
          ) : (
            <form onSubmit={this.handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label className="field-label">FULL NAME</label>
                <input
                  type="text"
                  placeholder="e.g. Jordan Smith"
                  value={name}
                  onChange={(e) => this.setState({ name: e.target.value })}
                  className="gateway-input"
                  required
                />
              </div>

              <div>
                <label className="field-label">EMAIL ADDRESS</label>
                <input
                  type="email"
                  placeholder="jordan@unesco-literacy.org"
                  value={email}
                  onChange={(e) => this.setState({ email: e.target.value })}
                  className="gateway-input"
                  required
                />
              </div>

              <div>
                <label className="field-label">PASSWORD</label>
                <input
                  type="password"
                  placeholder="Create secure password"
                  value={password}
                  onChange={(e) => this.setState({ password: e.target.value })}
                  className="gateway-input"
                  required
                />
              </div>

              <div>
                <label className="field-label">READING LEVEL</label>
                <select
                  value={readingLevel}
                  onChange={(e) => this.setState({ readingLevel: e.target.value })}
                  className="gateway-input"
                >
                  <option value="Beginner">Beginner (Foundational)</option>
                  <option value="Intermediate">Intermediate (Secondary / Fluency)</option>
                  <option value="Advanced">Advanced (Academic & Technical)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-gateway-submit"
                style={{ background: 'linear-gradient(135deg, #1ec97e, #0c7546)' }}
              >
                {loading ? 'Initializing Profile...' : 'Register UNESCO Account'}
              </button>
            </form>
          )}

          {/* Footer controls */}
          <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              type="button"
              className="btn-ghost-nav"
              style={{ padding: '6px 12px', fontSize: '11px' }}
              onClick={onCancel}
            >
              ← Back to Assistive Reader
            </button>

            <span style={{ fontSize: '11px', color: 'var(--text-dim)', fontFamily: 'JetBrains Mono' }}>
              SHA-256 • JWT 7D
            </span>
          </div>
        </div>
      </div>
    );
  }
}

export default LoginGateway;
