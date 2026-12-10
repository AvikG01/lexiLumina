import React, { Component } from 'react';
import { securityService } from '../services/security';

class ProfileEditor extends Component {
  constructor(props) {
    super(props);
    const user = props.user || {};
    this.state = {
      name: user.name || '',
      bio: user.bio || '',
      readingLevel: user.readingLevel || 'Intermediate',
      avatarSeed: user.name || 'Learner',
      saving: false,
      feedback: ''
    };

    this.handleSubmit = this.handleSubmit.bind(this);
  }

  componentWillReceiveProps(nextProps) {
    if (nextProps.user && nextProps.user !== this.props.user) {
      this.setState({
        name: nextProps.user.name || '',
        bio: nextProps.user.bio || '',
        readingLevel: nextProps.user.readingLevel || 'Intermediate',
        avatarSeed: nextProps.user.name || 'Learner'
      });
    }
  }

  handleSubmit(e) {
    e.preventDefault();
    const { name, bio, readingLevel, avatarSeed } = this.state;
    const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(avatarSeed)}`;

    this.setState({ saving: true, feedback: '' });
    this.props.onUpdateProfile({
      name,
      bio,
      readingLevel,
      avatar
    }).then((res) => {
      this.setState({ saving: false });
      if (res && res.success) {
        this.setState({ feedback: '✓ Profile updated and synchronized with cloud database!' });
      } else {
        this.setState({ feedback: (res && res.message) || 'Failed to update profile.' });
      }
    }).catch(() => {
      this.setState({ saving: false, feedback: 'Error communicating with profile service.' });
    });
  }

  render() {
    const { user, token, onBack } = this.props;
    const { name, bio, readingLevel, avatarSeed, saving, feedback } = this.state;
    const previewAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(avatarSeed || 'user')}`;
    const tokenMeta = securityService.getTokenExpiryMeta(token);

    return (
      <div className="workspace-container" style={{ maxWidth: '840px', paddingBottom: '100px' }}>
        <div className="lumina-glass" style={{ padding: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 6px', color: '#fff' }}>
                👤 User Profile & Cognitive Identity
              </h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: 0 }}>
                Manage your learner preferences and verify your 7-Day JWT cryptographic identity
              </p>
            </div>

            <button className="btn-ghost-nav" onClick={onBack}>
              ← Back to Dashboard
            </button>
          </div>

          {feedback && (
            <div style={{
              padding: '12px 18px',
              borderRadius: 'var(--radius-sm)',
              background: feedback.startsWith('✓') ? 'rgba(30, 201, 126, 0.15)' : 'rgba(240, 77, 154, 0.15)',
              border: `1px solid ${feedback.startsWith('✓') ? '#1ec97e' : '#f04d9a'}`,
              color: '#fff',
              fontSize: '13px',
              marginBottom: '20px'
            }}>
              {feedback}
            </div>
          )}

          <form onSubmit={this.handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Avatar Preview & Seed */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '20px',
              padding: '16px',
              background: 'rgba(255, 255, 255, 0.03)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)'
            }}>
              <img
                src={previewAvatar}
                alt="Avatar Preview"
                style={{
                  width: '72px',
                  height: '72px',
                  borderRadius: '50%',
                  border: '2px solid var(--cyan-primary)',
                  boxShadow: 'var(--cyan-glow)'
                }}
              />
              <div style={{ flex: 1 }}>
                <label className="field-label">AVATAR SEED (AUTO-GENERATED)</label>
                <input
                  type="text"
                  value={avatarSeed}
                  onChange={(e) => this.setState({ avatarSeed: e.target.value })}
                  placeholder="Type any word to customize avatar"
                  className="gateway-input"
                  style={{ maxWidth: '320px' }}
                />
              </div>
            </div>

            {/* Read-Only Verified Security Claims */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label className="field-label">VERIFIED EMAIL (IMMUTABLE)</label>
                <input
                  type="email"
                  value={(user && user.email) || ''}
                  disabled
                  className="gateway-input"
                  style={{ opacity: 0.7, cursor: 'not-allowed' }}
                />
              </div>

              <div>
                <label className="field-label">ACCOUNT ROLE / PERMISSION TIER</label>
                <input
                  type="text"
                  value={(user && user.role) ? user.role.toUpperCase() : 'LEARNER'}
                  disabled
                  className="gateway-input"
                  style={{ opacity: 0.7, cursor: 'not-allowed', color: 'var(--cyan-primary)' }}
                />
              </div>
            </div>

            {/* Editable Fields */}
            <div>
              <label className="field-label">FULL DISPLAY NAME</label>
              <input
                type="text"
                value={name}
                onChange={(e) => this.setState({ name: e.target.value })}
                className="gateway-input"
                required
              />
            </div>

            <div>
              <label className="field-label">READING LEVEL PROFICIENCY</label>
              <select
                value={readingLevel}
                onChange={(e) => this.setState({ readingLevel: e.target.value })}
                className="gateway-input"
              >
                <option value="Beginner">Beginner (Foundational Phonics)</option>
                <option value="Intermediate">Intermediate (Young Adult / Secondary)</option>
                <option value="Advanced">Advanced (Academic & Technical)</option>
              </select>
            </div>

            <div>
              <label className="field-label">BIO & COGNITIVE NOTES</label>
              <textarea
                rows="4"
                value={bio}
                onChange={(e) => this.setState({ bio: e.target.value })}
                placeholder="Describe your reading habits or assistive focus areas..."
                className="gateway-input"
                style={{ fontFamily: 'inherit', lineHeight: '1.5' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button type="button" className="btn-ghost-nav" onClick={onBack}>
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="btn-gateway-submit"
                style={{ width: 'auto', padding: '10px 24px' }}
              >
                {saving ? 'Synchronizing with Database...' : 'Save Profile Changes (PUT /api/auth/profile)'}
              </button>
            </div>
          </form>

          {/* Cryptographic Session Telemetry */}
          <div style={{
            marginTop: '32px',
            padding: '16px',
            background: 'rgba(0, 0, 0, 0.3)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-subtle)',
            fontSize: '11px',
            fontFamily: 'JetBrains Mono, monospace',
            color: 'var(--text-dim)'
          }}>
            <strong style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
              🔐 Cryptographic Token Inspection:
            </strong>
            <div>JWT Issued At: {tokenMeta.issuedAt || 'Session Start'}</div>
            <div>JWT Expiration: {tokenMeta.expiresAt || 'Active'} ({tokenMeta.text})</div>
            <div>Security Protocol: Bearer HTTP Header Authentication</div>
          </div>
        </div>
      </div>
    );
  }
}

export default ProfileEditor;
