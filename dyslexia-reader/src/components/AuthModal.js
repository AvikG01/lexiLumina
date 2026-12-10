import React, { Component } from 'react';

class AuthModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isRegistering: false,
      email: '',
      password: '',
      name: '',
      readingLevel: 'Intermediate',
      error: ''
    };
    this.handleLogin = this.handleLogin.bind(this);
    this.handleRegister = this.handleRegister.bind(this);
    this.selectDemoUser = this.selectDemoUser.bind(this);
  }

  selectDemoUser(email, password) {
    this.setState({ error: '' });
    this.props.onLogin(email, password).then((res) => {
      if (res && res.success) {
        this.props.onClose();
      } else {
        this.setState({ error: (res && res.message) || 'Login failed' });
      }
    });
  }

  handleLogin(e) {
    e.preventDefault();
    const { email, password } = this.state;
    this.setState({ error: '' });
    this.props.onLogin(email, password).then((res) => {
      if (res && res.success) {
        this.props.onClose();
      } else {
        this.setState({ error: (res && res.message) || 'Invalid credentials' });
      }
    });
  }

  handleRegister(e) {
    e.preventDefault();
    const { email, password, name, readingLevel } = this.state;
    this.setState({ error: '' });
    this.props.onRegister({ email, password, name, readingLevel }).then((res) => {
      if (res && res.success) {
        this.props.onClose();
      } else {
        this.setState({ error: (res && res.message) || 'Registration failed' });
      }
    });
  }

  render() {
    const { isOpen, onClose, currentUser } = this.props;
    const { isRegistering, email, password, name, readingLevel, error } = this.state;

    if (!isOpen) return null;

    return (
      <div className="modal-overlay-backdrop" onClick={onClose}>
        <div className="modal-dialog-glass" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
          <button className="modal-close-corner" onClick={onClose}>✕</button>

          <div style={{ marginBottom: '20px', textAlign: 'center' }}>
            <h2 style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 6px' }}>
              👤 UNESCO Learner & Researcher Access
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '12px', margin: 0 }}>
              Currently signed in as: <strong style={{ color: 'var(--cyan-primary)' }}>{currentUser ? currentUser.name : 'Guest'}</strong>
            </p>
          </div>

          {/* Quick Demo Account Selector */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px', textAlign: 'center' }}>
              FAST 1-CLICK DEMO PROFILES
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                type="button"
                className="btn-ghost-nav"
                style={{ flexDirection: 'column', padding: '10px', height: 'auto', textAlign: 'center' }}
                onClick={() => this.selectDemoUser('alex@unesco-literacy.org', 'password123')}
              >
                <span style={{ fontWeight: 800, color: 'var(--cyan-primary)' }}>Alex Mercer</span>
                <span style={{ fontSize: '10px', color: 'var(--text-dim)' }}>Learner Profile</span>
              </button>

              <button
                type="button"
                className="btn-ghost-nav"
                style={{ flexDirection: 'column', padding: '10px', height: 'auto', textAlign: 'center' }}
                onClick={() => this.selectDemoUser('elena@unesco-literacy.org', 'adminpassword')}
              >
                <span style={{ fontWeight: 800, color: 'var(--amber-accent)' }}>Dr. Elena Rostova</span>
                <span style={{ fontSize: '10px', color: 'var(--text-dim)' }}>Researcher / Admin</span>
              </button>
            </div>
          </div>

          {error && (
            <div style={{
              background: 'rgba(240, 77, 154, 0.15)',
              border: '1px solid #f04d9a',
              borderRadius: 'var(--radius-sm)',
              padding: '8px 12px',
              color: '#fff',
              fontSize: '12px',
              marginBottom: '14px',
              textAlign: 'center'
            }}>
              {error}
            </div>
          )}

          {!isRegistering ? (
            <form onSubmit={this.handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <input
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => this.setState({ email: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid var(--border-subtle)',
                    color: '#fff',
                    fontSize: '13px'
                  }}
                  required
                />
              </div>

              <div>
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => this.setState({ password: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid var(--border-subtle)',
                    color: '#fff',
                    fontSize: '13px'
                  }}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn-ghost-nav"
                style={{
                  background: 'linear-gradient(135deg, #10e0f8, #0099cc)',
                  color: '#090d16',
                  fontWeight: 800,
                  border: 'none',
                  justifyContent: 'center',
                  padding: '10px'
                }}
              >
                Sign In to Cloud
              </button>

              <p style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)', margin: '8px 0 0' }}>
                New learner?{' '}
                <span
                  style={{ color: 'var(--cyan-primary)', cursor: 'pointer', textDecoration: 'underline' }}
                  onClick={() => this.setState({ isRegistering: true, error: '' })}
                >
                  Create an account
                </span>
              </p>
            </form>
          ) : (
            <form onSubmit={this.handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => this.setState({ name: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-subtle)',
                  color: '#fff',
                  fontSize: '13px'
                }}
                required
              />

              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => this.setState({ email: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-subtle)',
                  color: '#fff',
                  fontSize: '13px'
                }}
                required
              />

              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => this.setState({ password: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-subtle)',
                  color: '#fff',
                  fontSize: '13px'
                }}
                required
              />

              <select
                value={readingLevel}
                onChange={(e) => this.setState({ readingLevel: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(15, 23, 42, 0.95)',
                  border: '1px solid var(--border-subtle)',
                  color: '#fff',
                  fontSize: '13px'
                }}
              >
                <option value="Beginner">Reading Level: Beginner</option>
                <option value="Intermediate">Reading Level: Intermediate</option>
                <option value="Advanced">Reading Level: Advanced</option>
              </select>

              <button
                type="submit"
                className="btn-ghost-nav"
                style={{
                  background: 'linear-gradient(135deg, #1ec97e, #0e854f)',
                  color: '#090d16',
                  fontWeight: 800,
                  border: 'none',
                  justifyContent: 'center',
                  padding: '10px'
                }}
              >
                Register & Initialize Settings
              </button>

              <p style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)', margin: '8px 0 0' }}>
                Already registered?{' '}
                <span
                  style={{ color: 'var(--cyan-primary)', cursor: 'pointer', textDecoration: 'underline' }}
                  onClick={() => this.setState({ isRegistering: false, error: '' })}
                >
                  Sign in
                </span>
              </p>
            </form>
          )}
        </div>
      </div>
    );
  }
}

export default AuthModal;
